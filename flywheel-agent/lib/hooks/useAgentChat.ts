import { useState, useRef } from 'react';
import { useChatStore, ResultBlock } from '../store/useChatStore';

export function useAgentChat() {
  const { 
    addUserMessage, 
    addAssistantPlaceholder, 
    updateMessageStatus, 
    appendStreamChunk, 
    addResultBlock 
  } = useChatStore();

  // 记录打字机定时器，防止组件卸载时内存泄漏
  const typewriterRef = useRef<NodeJS.Timeout | null>(null);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    // 1. 用户消息上屏
    addUserMessage(text);

    // 2. 召唤 Agent，生成占位气泡 -> 进入 'thinking'
    const msgId = addAssistantPlaceholder();

    // ==========================================
    // 模拟阶段 1：思考与工具调用 (延迟 800ms)
    // ==========================================
    setTimeout(() => {
      updateMessageStatus(msgId, 'calling_tool');
      addResultBlock(msgId, {
        type: 'tool_status',
        events: [{ step: 'Querying MCP Server: 正在检索目标岗位技能树...', status: 'pending' }]
      });
    }, 800);

    // ==========================================
    // 模拟阶段 2：工具调用完成，吐出结构化数据 (延迟 2500ms)
    // ==========================================
    setTimeout(() => {
      // 告诉状态机：我要开始渲染结果了！
      updateMessageStatus(msgId, 'rendering_result');
      
      // 塞入一份严格符合 Schema 的 Mock 数据，给 FE-2 去画右侧卡片
      const mockRecommendations: ResultBlock = {
        type: 'career_recommendations',
        items: [
          { role: 'Senior UI/UX Designer', matchScore: 94.8, reason: '你的系统化设计思维和 Figma 掌握度远超平均水平。' },
          { role: 'Product Designer (AI方向)', matchScore: 88.5, reason: '你具备一定的技术敏感度，适合向 AI 产品设计转型。' }
        ]
      };
      addResultBlock(msgId, mockRecommendations);

    }, 2500);

    // ==========================================
    // 模拟阶段 3：流式文本打字机输出 (延迟 2800ms 开始)
    // ==========================================
    setTimeout(() => {
      const mockText = "根据你提供的专业背景，我已经为你调取了全网最新的职业图谱。以上是与你匹配度最高的两个方向（请查看右侧雷达分析）。建议你近期重点提升【商业战略】板块的认知，有什么想深入了解的吗？";
      let currentIndex = 0;

      typewriterRef.current = setInterval(() => {
        if (currentIndex < mockText.length) {
          // 每次切 1~3 个字符，模拟真实大模型的流式吐字感
          const chunkSize = Math.floor(Math.random() * 3) + 1;
          const chunk = mockText.slice(currentIndex, currentIndex + chunkSize);
          
          appendStreamChunk(msgId, chunk);
          currentIndex += chunkSize;
        } else {
          // 打字结束，清理定时器，状态置为 done
          if (typewriterRef.current) clearInterval(typewriterRef.current);
          updateMessageStatus(msgId, 'done');
        }
      }, 50); // 每 50ms 吐出一次

    }, 2800);
  };

  return { sendMessage };
}