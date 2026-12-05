import { siteConfig } from '@/lib/config'
import LazyImage from './LazyImage'
import React from 'react'

interface BeiAnGongAnProps {
  className?: string
  /**
   * 自定义图标路径，默认为'/images/gongan.png'
   */
  iconPath?: string
  /**
   * 自定义图标尺寸，默认为15
   */
  iconSize?: number
}

/**
 * 公安备案号组件
 * @param {BeiAnGongAnProps} props - 组件属性
 * @returns {JSX.Element | null} 返回公安备案号组件或null
 */
export const BeiAnGongAn: React.FC<BeiAnGongAnProps> = ({
  className = '',
  iconPath = '/images/gongan.png',
  iconSize = 15
}: BeiAnGongAnProps): JSX.Element | null => {
  const BEI_AN_GONGAN = (siteConfig('BEI_AN_GONGAN') ||
    siteConfig('BEI_AN_GONG_AN')) as string | null | undefined

  // 兼容带空格或纯数字格式（如 "京公网安备 11010502030143 号"）
  const codeMatch =
    BEI_AN_GONGAN &&
    (String(BEI_AN_GONGAN).match(/(\d{6,})/) ||
      String(BEI_AN_GONGAN).match(/(\d+)\s*号?$/))
  const code = codeMatch?.[1] ?? null

  // 如果未配置则不渲染；若有文案但暂无数字则降级跳转公安备案首页
  if (!BEI_AN_GONGAN || !String(BEI_AN_GONGAN).trim()) {
    return null
  }

  const href = code
    ? `https://beian.mps.gov.cn/#/query/webSearch?code=${code}`
    : 'https://beian.mps.gov.cn/'

  return (
    <div className={className}>
      <LazyImage
        src={iconPath}
        width={iconSize}
        height={iconSize}
        alt='公安备案图标'
        className='inline-block align-middle'
        loading='lazy'
        decoding='async'
      />
      <a
        href={href}
        target='_blank'
        rel='noopener noreferrer nofollow'
        className='ml-1 hover:underline align-middle'
        aria-label={`公安备案号: ${BEI_AN_GONGAN}`}>
        {BEI_AN_GONGAN}
      </a>
    </div>
  )
}

BeiAnGongAn.displayName = 'BeiAnGongAn'