/* eslint-disable react/no-unknown-property */
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import CONFIG from './config'

/**
 * Butterfly 主题专属全局样式（复刻 jerryc127/hexo-theme-butterfly 设计规范）
 * 订阅 GlobalContext，确保 Notion 配置中心或在线主题切换器修改配置时实时重算 CSS 变量
 */
const Style = () => {
  useGlobal()
  const primary = siteConfig('BUTTERFLY_COLOR_PRIMARY', '#49B1F5', CONFIG)
  const primaryDark = siteConfig('BUTTERFLY_COLOR_PRIMARY_DARK', primary, CONFIG)
  const tocColor = siteConfig('BUTTERFLY_COLOR_TOC', '#00c4b6', CONFIG)
  const hoverColor = siteConfig('BUTTERFLY_COLOR_HOVER', '#FF7242', CONFIG)
  const bg = siteConfig('BUTTERFLY_COLOR_BG', '#f7f9fe', CONFIG)
  const bgDark = siteConfig('BUTTERFLY_COLOR_BG_DARK', '#0d0d0d', CONFIG)
  const card = siteConfig('BUTTERFLY_COLOR_CARD', '#ffffff', CONFIG)
  const cardDark = siteConfig('BUTTERFLY_COLOR_CARD_DARK', '#121212', CONFIG)
  const title = siteConfig('BUTTERFLY_COLOR_TITLE', '#1F2D3D', CONFIG)
  const titleDark = siteConfig('BUTTERFLY_COLOR_TITLE_DARK', '#f0f2f5', CONFIG)
  const text = siteConfig('BUTTERFLY_COLOR_TEXT', '#4C4948', CONFIG)
  const textDark = siteConfig('BUTTERFLY_COLOR_TEXT_DARK', '#c4c6c9', CONFIG)
  const meta = siteConfig('BUTTERFLY_COLOR_META', '#858585', CONFIG)
  const metaDark = siteConfig('BUTTERFLY_COLOR_META_DARK', '#858585', CONFIG)

  return (
    <style jsx global>{`
      #theme-butterfly {
        --butterfly-primary-light: ${primary};
        --butterfly-primary-dark: ${primaryDark};
        --butterfly-toc: ${tocColor};
        --butterfly-hover: ${hoverColor};
        --butterfly-red: #f47466;
        --butterfly-bg-light: ${bg};
        --butterfly-bg-dark: ${bgDark};
        --butterfly-card-light: ${card};
        --butterfly-card-dark: ${cardDark};
        --butterfly-title-light: ${title};
        --butterfly-title-dark: ${titleDark};
        --butterfly-text-light: ${text};
        --butterfly-text-dark: ${textDark};
        --butterfly-meta-light: ${meta};
        --butterfly-meta-dark: ${metaDark};

        --theme-color: var(--butterfly-primary-light);
        --bf-primary: var(--butterfly-primary-light);
        --bf-bg: var(--butterfly-bg-light);
        --bf-card: var(--butterfly-card-light);
        --bf-title: var(--butterfly-title-light);
        --bf-text: var(--butterfly-text-light);
        --bf-meta: var(--butterfly-meta-light);
        --bf-card-shadow: 0 3px 8px 6px rgba(7, 17, 27, 0.05);
        --bf-card-shadow-hover: 0 3px 8px 6px rgba(7, 17, 27, 0.09);

        background-color: var(--bf-bg);
        color: var(--bf-text);
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI',
          'Helvetica Neue', Lato, Roboto, 'PingFang SC', 'Microsoft YaHei',
          sans-serif;
      }

      .dark #theme-butterfly {
        --theme-color: var(--butterfly-primary-dark);
        --bf-primary: var(--butterfly-primary-dark);
        --bf-bg: var(--butterfly-bg-dark);
        --bf-card: var(--butterfly-card-dark);
        --bf-title: var(--butterfly-title-dark);
        --bf-text: var(--butterfly-text-dark);
        --bf-meta: var(--butterfly-meta-dark);
        --bf-card-shadow: 0 3px 8px 6px rgba(0, 0, 0, 0.35);
        --bf-card-shadow-hover: 0 3px 12px 6px rgba(0, 0, 0, 0.5);
      }

      /* Butterfly 文本选中青色高亮 */
      #theme-butterfly ::selection {
        background: var(--butterfly-toc);
        color: #ffffff;
      }

      /* 滚动条样式（深色模式低调暗灰，避免刺眼高亮） */
      ::-webkit-scrollbar {
        width: 6px;
        height: 6px;
      }
      ::-webkit-scrollbar-thumb {
        background: rgba(73, 177, 245, 0.55);
        border-radius: 6px;
      }
      ::-webkit-scrollbar-thumb:hover {
        background: ${primary};
      }
      ::-webkit-scrollbar-track {
        background-color: transparent;
      }
      .dark ::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.18);
      }
      .dark ::-webkit-scrollbar-thumb:hover {
        background: rgba(255, 255, 255, 0.35);
      }
      .dark ::-webkit-scrollbar-track {
        background-color: ${bgDark};
      }

      /* Butterfly 经典卡片阴影与圆角 */
      #theme-butterfly .bf-card {
        background-color: var(--bf-card);
        border-radius: 8px;
        box-shadow: var(--bf-card-shadow);
        transition: box-shadow 0.3s ease, transform 0.3s ease,
          background-color 0.3s ease;
      }
      #theme-butterfly .bf-card:hover {
        box-shadow: var(--bf-card-shadow-hover);
      }

      /* 顶部导航菜单底部滑入线条动画 */
      #theme-butterfly .bf-nav-item {
        position: relative;
        padding-bottom: 4px;
      }
      #theme-butterfly .bf-nav-item::after {
        position: absolute;
        bottom: 0;
        left: 0;
        width: 0;
        height: 3px;
        border-radius: 2px;
        background-color: #80c8f8;
        content: '';
        transition: width 0.3s ease-in-out;
      }
      #theme-butterfly .bf-nav-item:hover::after {
        width: 100%;
      }

      /* Follow Me 按钮经典弹跳滑入特效（复刻 Butterfly .btn-effects） */
      #theme-butterfly #card-info-btn {
        position: relative;
        z-index: 1;
        overflow: hidden;
        background-color: var(--bf-primary);
        color: #ffffff;
        border-radius: 6px;
        line-height: 2.35;
        transition: color 0.3s ease;
      }
      #theme-butterfly #card-info-btn::before {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        z-index: -1;
        background: var(--butterfly-hover);
        content: '';
        transition: transform 0.5s ease-out;
        transform: scaleX(0);
        transform-origin: 0 50%;
      }
      #theme-butterfly #card-info-btn:hover::before {
        transition-timing-function: cubic-bezier(0.45, 1.64, 0.47, 0.66);
        transform: scaleX(1);
      }

      /* 头像与社交图标 360° 旋转交互 */
      #theme-butterfly .bf-avatar-spin {
        transition: transform 0.5s ease;
      }
      #theme-butterfly .bf-avatar-spin:hover {
        transform: rotate(360deg);
      }
      #theme-butterfly .bf-social-spin i {
        transition: transform 0.35s ease, color 0.25s ease;
      }
      #theme-butterfly .bf-social-spin:hover i {
        transform: rotate(360deg);
        color: var(--bf-primary);
      }

      /* 公告小喇叭摇晃动画 */
      @keyframes bfAnnounShake {
        0%,
        100% {
          transform: scale(1) rotate(0deg);
        }
        15%,
        45% {
          transform: scale(1.12) rotate(-12deg);
        }
        30%,
        60% {
          transform: scale(1.12) rotate(12deg);
        }
      }
      #theme-butterfly .bf-horn-shake {
        color: var(--butterfly-red);
        display: inline-block;
        animation: bfAnnounShake 1.2s ease-in-out infinite;
      }

      /* 右下角 #rightside 方形悬浮按钮（深色模式对齐原版低调深灰方块） */
      #theme-butterfly .bf-rightside-btn {
        width: 35px;
        height: 35px;
        border-radius: 5px;
        background-color: var(--bf-primary);
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 15px;
        margin-bottom: 6px;
        box-shadow: 0 2px 6px rgba(7, 17, 27, 0.18);
        transition: background-color 0.25s ease, color 0.25s ease,
          transform 0.25s ease, opacity 0.25s ease;
      }
      .dark #theme-butterfly .bf-rightside-btn {
        background-color: #222222;
        color: #c4c6c9;
        border: 1px solid rgba(255, 255, 255, 0.08);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
      }
      #theme-butterfly .bf-rightside-btn:hover,
      .dark #theme-butterfly .bf-rightside-btn:hover {
        background-color: var(--butterfly-hover);
        color: #ffffff;
        border-color: transparent;
      }

      /* Notion 正文 Butterfly 风格增强（引用块、链接、行内代码） */
      #theme-butterfly .notion-quote {
        border-left: 3px solid var(--bf-primary) !important;
        background-color: rgba(73, 177, 245, 0.1);
        border-radius: 0 6px 6px 0;
        padding: 0.75rem 1rem !important;
        color: var(--bf-text);
      }
      #theme-butterfly .notion-inline-code {
        color: var(--butterfly-red) !important;
        background: rgba(27, 31, 35, 0.06) !important;
        border-radius: 4px;
        padding: 0.15em 0.4em !important;
      }
      .dark #theme-butterfly .notion-inline-code {
        background: rgba(255, 255, 255, 0.1) !important;
      }

      /* TOC 目录高亮胶囊（Butterfly 经典青绿色胶囊） */
      #theme-butterfly .bf-toc-item {
        display: block;
        padding: 4px 10px;
        margin: 2px 0;
        border-radius: 5px;
        color: var(--bf-text);
        font-size: 0.9rem;
        line-height: 1.6;
        transition: all 0.25s ease;
      }
      #theme-butterfly .bf-toc-item:hover {
        color: var(--bf-primary);
      }
      #theme-butterfly .bf-toc-item-active {
        background-color: var(--butterfly-toc) !important;
        color: #ffffff !important;
        font-weight: 500;
      }
    `}</style>
  )
}

export { Style }
