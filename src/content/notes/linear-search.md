---
title: 最短路径问题
summary: Floyd
date: 2026-12-17
topic: 算法
notebook:
  id: search-algorithms
  chapter: basics
  order: 10
---
### Floyd算法
```cpp
//图：邻接矩阵
//c[i][j][k]：从 i到 j的最短路径长度，其中该路径中允许经过的顶点（不包含两端点）编号都 <=k
//c[i][j]：从 i到 j的最短路径长度（可将三维压缩成二维）
//kay[i][j]：从 i到 j的最短路径中的最大 k值，用于重建路径
void Floyd(int** graph, int** c, int** kay, int n){
    //初始状态：对角线为 0，两点间无边为 NoEdge
    for (int i = 1; i <= n; i++){
        for (int j = 1; j <= n; j++){
            c[i][j] = graph[i][j];
            kay[i][j] = 0;
        }
    }

    //状态转移
    for (int k = 1; k <= n; k++){  //注意k在最外层
        for (int i = 1; i <= n; i++){
            for (int j = 1; j <= n; j++){
                //注意这里的条件判断：直接 c[i][k]+c[k][j]会溢出，所以要先判断 NoEdge
                if (c[i][k]!=NoEdge && c[k][j]!=NoEdge &&
                    (c[i][j]==NoEdge || c[i][j] > c[i][k]+c[k][j])){
                    c[i][j] = c[i][k]+c[k][j];
                    kay[i][j] = k;
                }
            }
        }
    }
}
```
**时间复杂度**：$O(n^3)$。三层遍历
**空间复杂度**：$O(n^2)$。c和kay都是二维数组（graph是题目输入的图，不算作我们算法实现的开销）

```cpp
//输出i到j的最短路径
void outputPath(int** c, int** kay, int i, int j){
    if (c[i][j] == Noedge){  //这里判断kay[i][j]==0行不行呢？不行，因为有可能i和j是相邻节点
        cout << "There is no path from " << i << "to " << j << endl;
        return;
    }
    
    cout << "The path is " << i << ' ';
    outputPath(kay,i,j);
}

//递归
void outputPath(int** kay, int i, int j){
    if (i == j) return;
    if (kay[i][j] == 0){  //递归出口
        cout << j << ' ';
    }else{
        outputPath(kay,i,kay[i][j]);
        outputPath(kay,kay[i][j],j);
    } 
}
```
**时间复杂度**：$O(L)，L为路径长度$。路径上的每一个中间节点都会被作为分割点访问一次
**空间复杂度**：$最好O(logL)，最坏O(L)$。最好：递归树是一棵平衡二叉树；最坏：递归树退化为一条长链

