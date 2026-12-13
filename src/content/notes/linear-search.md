---
title: 从线性查找开始
summary: 逐个检查元素，弄清什么时候返回下标，什么时候报告没有找到。
date: "2026-12-10"
topic: 算法
notebook:
  id: search-algorithms
  chapter: basics
  order: 10
---

假设数组是 `[7, 2, 8, 2]`，要找数字 `2`。从左往右看，第二个位置就符合条件。下标从 $0$ 开始，所以结果是 $1$。

## 写成程序

线性查找（从一端开始逐个检查）可以直接用循环表示。函数找到第一个匹配值就返回下标，扫完整个数组仍未找到时返回 `-1`。

```cpp
#include <iostream>
#include <vector>

int linearSearch(const std::vector<int>& values, int target) {
    for (int index = 0; index < static_cast<int>(values.size()); ++index) {
        if (values[index] == target) {
            return index;
        }
    }
    return -1;
}

int main() {
    const std::vector<int> values{7, 2, 8, 2};
    const int targets[]{2, 9};

    for (int target : targets) {
        int index = linearSearch(values, target);
        if (index >= 0) {
            std::cout << target << " 在下标 " << index << '\n';
        } else {
            std::cout << "未找到 " << target << '\n';
        }
    }
}
```

## 什么时候能更快

目标在最右边或根本不存在时，线性查找要检查所有 $n$ 个元素，时间复杂度为 $O(n)$。如果数组已经从小到大排序，就可以利用顺序一次排除一大段候选位置，下一篇的二分查找正是这样做的。
