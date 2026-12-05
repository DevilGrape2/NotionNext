import { useMemo } from 'react'
import Card from './Card'

function formatRelativeTime(timestamp) {
  if (!timestamp) return ''
  const diffMs = Math.max(0, Date.now() - timestamp)
  const diffDays = Math.floor(diffMs / 86400000)
  if (diffDays === 0) return '今天'
  if (diffDays < 30) return `${diffDays} 天前`
  const diffMonths = Math.floor(diffDays / 30)
  if (diffMonths < 12) return `${diffMonths} 个月前`
  return `${Math.floor(diffMonths / 12)} 年前`
}

/**
 * Butterfly「网站信息」侧栏统计卡片（对齐原版 4 项：文章数目、本站访客数、本站总浏览量、最后更新时间）
 */
export function AnalyticsCard({ postCount, allNavPages, posts, latestPosts }) {
  const lastUpdatedText = useMemo(() => {
    const source =
      (allNavPages?.length ? allNavPages : null) ||
      (posts?.length ? posts : null) ||
      latestPosts ||
      []
    let maxTs = 0
    source.forEach(item => {
      const ts = Number(item?.publishDate) || 0
      if (ts > maxTs) maxTs = ts
    })
    return formatRelativeTime(maxTs)
  }, [allNavPages, posts, latestPosts])

  return (
    <Card>
      <div className='flex items-center text-[1.1em] font-medium text-[var(--bf-title)] mb-3'>
        <i className='fas fa-chart-line mr-2 text-[#49B1F5]' />
        <span>网站信息</span>
      </div>

      <div className='text-sm space-y-2 text-[var(--bf-text)]'>
        <div className='flex justify-between items-center'>
          <span>文章数目 :</span>
          <span className='font-medium'>{postCount ?? 0}</span>
        </div>

        <div className='flex justify-between items-center busuanzi_container_site_uv'>
          <span>本站访客数 :</span>
          <span className='busuanzi_value_site_uv font-medium'>-</span>
        </div>

        <div className='flex justify-between items-center busuanzi_container_site_pv'>
          <span>本站总浏览量 :</span>
          <span className='busuanzi_value_site_pv font-medium'>-</span>
        </div>

        {lastUpdatedText && (
          <div className='flex justify-between items-center'>
            <span>最后更新时间 :</span>
            <span className='font-medium'>{lastUpdatedText}</span>
          </div>
        )}
      </div>
    </Card>
  )
}
