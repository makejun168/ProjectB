<script setup>
import { computed, ref } from 'vue'
import { operations } from '../data/operations.js'
const section = ref(operations[0])
const selected = ref(0)
const record = computed(() => section.value.records[selected.value])
function choose(item) {
  section.value = item
  selected.value = 0
}
</script>

<template>
  <article id="operations" aria-labelledby="ops-title">
    <div class="ops-intro">
      <h3 id="ops-title">手工星球 · 游戏运营后台</h3>
      <p>
        我参与了《手工星球》内部运营后台的前端开发，涉及账号与角色管理、封禁处理、游戏邮件和 UGC
        内容审核。以“没有收到活动奖励”为例，先确认玩家使用的角色，再核对邮件的发放范围和附件领取状态，就能区分发错区服和奖励尚未领取两种情况。
      </p>
    </div>
    <div class="ops-console">
      <div class="ops-bar"><strong>运营工作台</strong><span>交互示例 · 虚构数据</span></div>
      <div class="ops-body">
        <div class="ops-menu" role="group" aria-label="后台业务模块">
          <button
            v-for="item in operations"
            :key="item.label"
            type="button"
            :aria-pressed="item.label === section.label"
            @click="choose(item)"
          >
            {{ item.label }}
          </button>
        </div>
        <div class="ops-content">
          <h4>{{ section.heading }}</h4>
          <p class="ops-note">{{ section.note }}</p>
          <div class="ops-records" role="group" aria-label="示例记录">
            <button
              v-for="(row, i) in section.records"
              :key="row[1]"
              type="button"
              :aria-pressed="selected === i"
              @click="selected = i"
            >
              <span>{{ row[0] }}</span><span>{{ row[1] }}</span
              ><span>{{ row[2] }}</span>
            </button>
          </div>
          <div class="ops-detail" role="status">
            <strong>{{ record[3] }}</strong>
            <p>{{ record[4] }}</p>
          </div>
        </div>
      </div>
    </div>
    <p class="ops-sources">
      演示流程参考
      <a href="https://create.roblox.com/docs/production/bans" target="_blank" rel="noopener"
        >Roblox 封禁管理 ↗</a
      >
      <a
        href="https://docs.unity.com/zh-cn/services/solutions/in-game-mailbox"
        target="_blank"
        rel="noopener"
        >Unity 游戏邮件 ↗</a
      >
      <a
        href="https://learn.microsoft.com/en-us/gaming/playfab/economy-monetization/economy-v2/ugc/moderation"
        target="_blank"
        rel="noopener"
        >PlayFab 内容审核 ↗</a
      >
    </p>
  </article>
</template>
