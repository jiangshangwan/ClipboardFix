/*
 * Copyright (c) 2026 江上晚 (jiangshangwan) <liyd9745@gmail.com>
 * SPDX-License-Identifier: GPL-3.0-only
 * https://github.com/jiangshangwan/ClipboardFix
 */
package com.clipboardfix

import android.view.inputmethod.InputMethodManager
import dalvik.system.BaseDexClassLoader
import java.lang.reflect.Method

/**
 * 解锁 MIUI 全面屏优化（第三方输入法底部常用语 / 剪贴板入口）。
 *
 * <p>系统默认只允许自带输入法在全面屏键盘底部展示常用语与剪贴板入口，第三方输入法被
 * 判定为「不支持」。本模块在第三方输入法进程内安装 hook，把支持标志恒置为真，使系统
 * 放行底部入口；小米 / 定制版输入法走原生逻辑，不做改动。
 *
 * <p>实现要点：
 * <ol>
 *   <li>静态字段 `sIsImeSupport`（int 或 boolean）恒置为真，兼容旧版 ROM；</li>
 *   <li>hook 全部 `isImeSupport()` 恒返回 true，覆盖字段被重新计算或服务重建的时机；</li>
 *   <li>hook 类静态初始化，在 `<clinit>` 之后补写支持标志，覆盖动态加载时序。</li>
 * </ol>
 *
 * <p>常用语面板类位于运行时动态 dex 中，必须拦截 `InputMethodModuleManager.loadDex`，
 * 手动把 dex 挂入 classloader 后才能按名找到底栏类并安装列表相关 hook。cf/imeu-core-1218a
 */
object ImeUnlockHook {

    /** 小米定制输入法：走原生全面屏逻辑，不改支持标志。 */
    private val MIUI_IME_LIST = arrayOf(
        "com.iflytek.inputmethod.miui",
        "com.sohu.inputmethod.sogou.xiaomi",
        "com.baidu.input_mi",
        "com.miui.catcherpatch",
        "com.xiaomi.type",
    )

    /**
     * 全面屏优化入口。仅在第三方输入法进程调用。
     *
     * @param pkg        当前进程包名
     * @param cl         默认 classloader
     * @param imeUnlock  全面屏优化解锁开关（关闭时不安装任何 hook）
     */
    @JvmStatic
    fun init(pkg: String, cl: ClassLoader, imeUnlock: Boolean) {
        if (!imeUnlock) return
        val isNonCustomize = pkg !in MIUI_IME_LIST
        if (!isNonCustomize) {
            log(pkg + " skip (customized)")
            return
        }
        log(pkg + " start")

        var injector = Reflect.findClassIfExists(
                "android.inputmethodservice.InputMethodServiceInjector", cl)
        if (injector == null) {
            injector = Reflect.findClassIfExists(
                    "android.inputmethodservice.InputMethodServiceStubImpl", cl)
        }
        if (injector != null) {
            hookSIsImeSupport(injector)
            hookIsXiaoAiEnable(injector)
        } else {
            log("WARN: InputMethodServiceInjector / InputMethodServiceStubImpl not found")
        }

        hookDeleteNotSupportIme(
                "android.inputmethodservice.InputMethodServiceInjector\$MiuiSwitchInputMethodListener",
                cl)
        hookModuleManagerLoadDex(cl, true)
        log(pkg + " done")
    }

    private fun log(msg: String) {
        XposedInit.log("[IME] " + msg)
    }

    /**
     * 跳过包名检查，直接开启输入法优化。三路互为兜底：改静态字段、hook 判断方法、
     * 在类初始化后补写。只要任一路命中即视为生效。cf/imeu-entry-1218b
     */
    private fun hookSIsImeSupport(clazz: Class<*>) {
        val fieldOk = hookSIsImeSupportField(clazz)
        val methodCount = hookIsImeSupportMethod(clazz)
        val clinitOk = hookClassInitToReapply(clazz)
        if (fieldOk || methodCount > 0 || clinitOk) {
            log("OK: ime support on " + clazz.name
                    + " (field=" + fieldOk + ", method=" + methodCount
                    + ", clinit=" + clinitOk + ")")
        } else {
            log("SKIP: neither sIsImeSupport field nor isImeSupport() in " + clazz.name)
        }
    }

    private fun hookSIsImeSupportField(clazz: Class<*>): Boolean {
        return try {
            val f = Reflect.findField(clazz, "sIsImeSupport")
            if (f.type == Boolean::class.java) {
                Reflect.setStaticField(clazz, "sIsImeSupport", true)
            } else {
                Reflect.setStaticField(clazz, "sIsImeSupport", 1)
            }
            true
        } catch (t: Throwable) {
            log("SKIP: field sIsImeSupport on " + clazz.name + " - " + t)
            false
        }
    }

    /**
     * 沿父类链把所有无参且返回 boolean / Boolean 的 isImeSupport() hook 为恒 true。
     * 静态、实例、私有方法都 hook，避免 ROM 改动签名后漏掉。
     *
     * @return 成功 hook 的方法数量
     */
    private fun hookIsImeSupportMethod(clazz: Class<*>): Int {
        var count = 0
        var c: Class<*>? = clazz
        while (c != null && c != Any::class.java) {
            val cc = c
            for (m in cc.declaredMethods) {
                if (m.name != "isImeSupport") continue
                val rt = m.returnType
                if (rt != Boolean::class.java && rt != java.lang.Boolean::class.java) continue
                try {
                    m.isAccessible = true
                    XposedInit.deoptimizeMethod(m)
                    XposedInit.hook(m) { java.lang.Boolean.TRUE }
                    count++
                    log("OK: isImeSupport(" + describeParams(m) + ") on " + cc.simpleName)
                } catch (t: Throwable) {
                    log("FAIL: method isImeSupport on " + cc.name + " - " + t)
                }
            }
            c = cc.superclass
        }
        return count
    }

    /** 类被重新初始化后，在静态初始化之后补写支持标志，覆盖所有初始化时序。 */
    private fun hookClassInitToReapply(clazz: Class<*>): Boolean {
        return try {
            XposedInit.hookClassInitializer(clazz) { chain ->
                val r = chain.proceed()
                hookSIsImeSupportField(clazz)
                log("reapplied support flag after <clinit> of " + clazz.simpleName)
                r
            }
            true
        } catch (t: Throwable) {
            log("SKIP: class initializer hook on " + clazz.name + " - " + t)
            false
        }
    }

    /** 把方法参数类型拼成可读字符串，便于在日志里确认签名差异。 */
    private fun describeParams(m: Method): String {
        val ps = m.parameterTypes
        if (ps.isEmpty()) return ""
        val sb = StringBuilder()
        for (i in ps.indices) {
            if (i > 0) sb.append(", ")
            sb.append(ps[i].simpleName)
        }
        return sb.toString()
    }

    /** 恢复被判定失效的小爱语音输入按钮。 */
    private fun hookIsXiaoAiEnable(clazz: Class<*>) {
        try {
            val m = clazz.getDeclaredMethod("isXiaoAiEnable")
            m.isAccessible = true
            XposedInit.hook(m) { java.lang.Boolean.FALSE }
            log("OK: isXiaoAiEnable on " + clazz.name)
        } catch (t: Throwable) {
            log("FAIL: isXiaoAiEnable on " + clazz.name + " - " + t)
        }
    }

    /** 修复切换输入法列表被裁剪的问题。 */
    private fun hookDeleteNotSupportIme(className: String, classLoader: ClassLoader) {
        try {
            val clazz = Reflect.findClassIfExists(className, classLoader)
            if (clazz == null) {
                log("SKIP: class not found " + className)
                return
            }
            var target: Method? = null
            for (m in clazz.declaredMethods) {
                if (m.name == "deleteNotSupportIme") {
                    target = m
                    break
                }
            }
            if (target == null) {
                log("SKIP: no deleteNotSupportIme in " + className)
                return
            }
            target.isAccessible = true
            XposedInit.hook(target) { null }
            log("OK: deleteNotSupportIme on " + className)
        } catch (t: Throwable) {
            log("FAIL: deleteNotSupportIme on " + className + " - " + t)
        }
    }

    /**
     * 底栏类位于运行时动态 dex，需拦截 loadDex 手动挂入 classloader，
     * 之后才能按名找到底栏类并安装列表相关 hook。cf/imeu-dex-1218c
     */
    private fun hookModuleManagerLoadDex(cl: ClassLoader, isNonCustomize: Boolean) {
        try {
            val managerClass = Reflect.findClassIfExists(
                    "android.inputmethodservice.InputMethodModuleManager", cl)
            if (managerClass == null) {
                log("SKIP: InputMethodModuleManager not found")
                return
            }
            var loadDex: Method? = null
            for (m in managerClass.declaredMethods) {
                val ps = m.parameterTypes
                if (m.name == "loadDex" && ps.size == 2
                        && ClassLoader::class.java.isAssignableFrom(ps[0])
                        && String::class.java == ps[1]) {
                    loadDex = m
                    break
                }
            }
            if (loadDex == null) {
                log("SKIP: loadDex(ClassLoader, String) not found")
                return
            }
            val ld = loadDex
            ld.isAccessible = true

            XposedInit.hook(ld) { chain ->
                val loader = chain.getArg(0) as ClassLoader
                val dexPath = chain.getArg(1) as String

                if (loader !is BaseDexClassLoader) {
                    return@hook null
                }
                try {
                    Class.forName("com.miui.inputmethod.InputMethodBottomManager", true, loader)
                    return@hook null
                } catch (ignored: ClassNotFoundException) {
                    // 首次加载，继续往下走
                }

                if (!addDexPath(loader, dexPath)) {
                    return@hook null
                }

                hookDeleteNotSupportIme(
                        "com.miui.inputmethod.InputMethodBottomManager\$MiuiSwitchInputMethodListener",
                        loader)

                val bottom = Reflect.findClassIfExists(
                        "com.miui.inputmethod.InputMethodBottomManager", loader)
                if (bottom != null) {
                    if (isNonCustomize) {
                        hookSIsImeSupport(bottom)
                        hookIsXiaoAiEnable(bottom)
                    }
                    hookGetSupportIme(bottom)
                } else {
                    log("WARN: InputMethodBottomManager not found after addDexPath")
                }
                return@hook null
            }
            log("OK: InputMethodModuleManager.loadDex")
        } catch (t: Throwable) {
            log("FAIL: hook loadDex - " + t)
        }
    }

    private fun addDexPath(loader: ClassLoader, dexPath: String): Boolean {
        var c: Class<*>? = loader.javaClass
        while (c != null) {
            val cc = c
            try {
                val m = cc.getDeclaredMethod("addDexPath", String::class.java)
                m.isAccessible = true
                m.invoke(loader, dexPath)
                return true
            } catch (e: NoSuchMethodException) {
                c = cc.superclass
            } catch (t: Throwable) {
                log("FAIL: addDexPath - " + t)
                return false
            }
        }
        log("FAIL: addDexPath not found on " + loader.javaClass.name)
        return false
    }

    /** 修复切换输入法列表：直接用系统已启用的输入法列表替换。 */
    private fun hookGetSupportIme(bottomClass: Class<*>) {
        try {
            val m = bottomClass.getDeclaredMethod("getSupportIme")
            m.isAccessible = true
            XposedInit.hook(m) { chain ->
                try {
                    val helper = Reflect.getStaticField(bottomClass, "sBottomViewHelper")
                    val imm = Reflect.getField(helper, "mImm")
                    return@hook (imm as InputMethodManager).enabledInputMethodList
                } catch (t: Throwable) {
                    log("getSupportIme fallback to original - " + t)
                    return@hook chain.proceed()
                }
            }
            log("OK: getSupportIme on " + bottomClass.name)
        } catch (t: Throwable) {
            log("FAIL: getSupportIme on " + bottomClass.name + " - " + t)
        }
    }
}
