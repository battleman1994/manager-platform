<script setup lang="ts">
import { ref } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart, PieChart } from 'echarts/charts'
import { TitleComponent, TooltipComponent, LegendComponent, GridComponent } from 'echarts/components'

use([CanvasRenderer, LineChart, BarChart, PieChart, TitleComponent, TooltipComponent, LegendComponent, GridComponent])

const option = ref({
  title: { text: '周访问量' },
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'] },
  yAxis: { type: 'value' },
  series: [{ data: [820, 932, 901, 934, 1290, 1330, 1320], type: 'line', smooth: true }],
})
</script>

<template>
  <div>
    <el-row :gutter="16" class="mb-4">
      <el-col v-for="item in 4" :key="item" :span="6">
        <el-card shadow="hover">
          <div class="text-gray-500 text-sm">指标 {{ item }}</div>
          <div class="text-2xl font-bold mt-2">{{ Math.floor(Math.random() * 10000) }}</div>
        </el-card>
      </el-col>
    </el-row>
    <el-card>
      <v-chart :option="option" class="h-400px" autoresize />
    </el-card>
  </div>
</template>
