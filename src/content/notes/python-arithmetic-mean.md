---
title: 用 Python 计算算术平均值
summary: 从一组具体数字出发，理解平均值公式和空列表的处理。
date: "2026-12-13"
topic: Python
tags: ["算术平均值", "基础语法"]
---

## 先看公式

算术平均值就是把所有数字加起来，再除以数字的个数。设数字有 $n$ 个，第 $i$ 个数字记为 $x_i$，用 $\bar{x}$ 表示平均值。

$$
\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i
$$

例如，数字 $2$、$4$ 和 $9$ 的总和是 $15$，除以 $3$ 后得到平均值 $5$。

## 用代码计算

Python 的 `sum()` 返回元素总和，`len()` 返回元素个数。下面先处理空列表，再执行除法，因为空列表里的元素个数是 $0$。

```python
def arithmetic_mean(values):
    # 空列表的平均值没有定义。
    if not values:
        raise ValueError("请至少提供一个数字")
    return sum(values) / len(values)


values = [2, 4, 9]
print(arithmetic_mean(values))  # 5.0
```

如果列表里只有一个数字，平均值就是这个数字本身。遇到空列表时，函数会明确报错，提醒调用者检查输入。
