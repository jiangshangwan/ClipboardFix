/*
 * Copyright (c) 2026 江上晚 (jiangshangwan) <liyd9745@gmail.com>
 * SPDX-License-Identifier: GPL-3.0-only
 * https://github.com/jiangshangwan/ClipboardFix
 */
package com.clipboardfix.util

import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

/**
 * 通用字符串、集合与时间工具集合。
 *
 * 本文件仅提供与业务无关的纯函数式辅助方法，不参与任何运行时行为，
 * 也不引用任何模块内部类型。cf/lang-1206b
 */
object CommonUtils {

    private const val DEFAULT_MAX_LENGTH = 120
    private const val ELLIPSIS = "…"

    /**
     * 按 Unicode 码点截断字符串，避免在高低代理对中间切断产生乱码。
     * [maxLength] 非正时返回空串；未超长时原样返回。
     */
    fun String.truncate(maxLength: Int = DEFAULT_MAX_LENGTH): String {
        if (maxLength <= 0) return ""
        val chars = toCharArray()
        if (chars.size <= maxLength) return this
        var count = 0
        var index = 0
        while (index < chars.size && count < maxLength) {
            val current = chars[index]
            val isSurrogatePair = Character.isHighSurrogate(current) &&
                index + 1 < chars.size &&
                Character.isLowSurrogate(chars[index + 1])
            if (isSurrogatePair) {
                count++
                index += 2
            } else {
                count++
                index++
            }
        }
        return String(chars, 0, index) + ELLIPSIS
    }

    /** 下划线命名转驼峰；连续分隔符折叠为一个。 */
    fun String.toCamelCase(separator: Char = '_'): String {
        if (isEmpty()) return this
        val builder = StringBuilder()
        var upperNext = false
        for (ch in this) {
            when {
                ch == separator -> upperNext = true
                upperNext -> {
                    builder.append(ch.uppercaseChar())
                    upperNext = false
                }
                else -> builder.append(ch)
            }
        }
        return builder.toString()
    }

    /** 安全分块；[size] 非正或集合为空时返回空列表，避免除零与死循环。 */
    fun <T> List<T>.chunkedSafe(size: Int): List<List<T>> {
        if (size <= 0 || isEmpty()) return emptyList()
        return chunked(size)
    }

    /** 去重并保持原始顺序，复杂度 O(n)。 */
    fun <T> List<T>.distinctStable(): List<T> {
        val seen = HashSet<T>()
        return filter { seen.add(it) }
    }

    /** 取第二个元素，越界返回 null。 */
    fun <T> List<T>.secondOrNull(): T? = getOrNull(1)

    /** 将数值约束在闭区间 [min, max] 内。 */
    fun Int.clamp(min: Int, max: Int): Int = when {
        this < min -> min
        this > max -> max
        else -> this
    }

    /** 毫秒时间戳格式化为可读时间，可指定 locale 与时区。 */
    fun Long.formatTime(
        pattern: String = "yyyy-MM-dd HH:mm:ss",
        locale: Locale = Locale.getDefault(),
        timeZone: TimeZone = TimeZone.getDefault(),
    ): String {
        val formatter = SimpleDateFormat(pattern, locale)
        formatter.timeZone = timeZone
        return formatter.format(Date(this))
    }

    /** 字节数转为人类可读单位（B / KB / MB / GB）。 */
    fun Long.humanReadableSize(): String {
        if (this <= 0) return "0 B"
        val units = arrayOf("B", "KB", "MB", "GB")
        var value = toDouble()
        var unit = 0
        while (value >= 1024.0 && unit < units.lastIndex) {
            value /= 1024.0
            unit++
        }
        return if (unit == 0) "${value.toLong()} ${units[unit]}"
        else String.format(Locale.US, "%.1f %s", value, units[unit])
    }

    /** 简单键值数据载体。 */
    data class Entry<K, V>(val key: K, val value: V)

    /** Map 转为有序 Entry 列表，保持迭代顺序。 */
    fun <K, V> Map<K, V>.toEntryList(): List<Entry<K, V>> =
        entries.map { Entry(it.key, it.value) }

    /** 过滤掉 value 为 null 的条目，返回不可变 Map。 */
    fun <K, V> Map<K, V?>.compact(): Map<K, V> =
        entries.filter { it.value != null }.associate { it.key to it.value as V }
}
