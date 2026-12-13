---
title: 用一个例子理解二分查找
summary: 看看有序数组的查找范围为什么能每次缩小一半，以及什么时候应该停下来。
date: "2026-12-13"
topic: 算法
notebook:
  id: search-algorithms
  chapter: sorted-data
  order: 10
---

假设手里有一个从小到大排好的数组 `[2, 4, 7, 9, 13, 18, 25]`，想知道 `13` 在哪里。先看中间的 `9`。因为 $9 < 13$，而 `9` 左边的数都更小，可以把它和左边的数一起排除。

## 手动走一遍

1. 从下标 `0` 到 `6` 查找，中间值是 `9`，接下来只看下标 `4` 到 `6`。
2. 新的中间值是 `18`。它比目标大，接下来只看下标 `4`。
3. 下标 `4` 正好是 `13`，返回 `4`。

## 如何确定边界

下面用闭区间（包含左右两个端点的范围）表示还没排除的部分。初始化时 `right` 指向最后一个元素。每次已经检查过 `mid`，收缩时就把它排除。

```cpp
int binarySearch(const std::vector<int>& values, int target) {
    int left = 0;
    int right = static_cast<int>(values.size()) - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (values[mid] == target) return mid;
        if (values[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return -1;
}
```

初始有 $n$ 个元素时，缩小 $k$ 次后，候选数至多为

$$
\left\lfloor \frac{n}{2^k} \right\rfloor
$$

因此查找用时随元素个数按对数增长，记作 $O(\log n)$。空数组一开始就满足 `left > right`，会直接返回 `-1`。
