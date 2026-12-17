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
```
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

    for (int k = 1; k <= n; k++){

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