import { siteConfig } from '@/lib/config'
import Card from './Card'

/**
 * Butterfly「网站资讯」侧栏统计卡片（对接 EdgeOne 自托管不蒜子 PV/UV）
 */
export function AnalyticsCard(props) {
  const { postCount } = props
  const since = siteConfig('SINCE')
  let runDays = null
  if (since) {
    const startMs = new Date(`${since}-01-01`).getTime()
    if (!Number.isNaN(startMs)) {
      runDays = Math.max(1, Math.floor((Date.now() - startMs) / 86400000))
    }
  }

  return (
    <Card>
      <div className='flex items-center text-[1.1em] font-medium text-[var(--bf-title)] mb-3'>
        <i className='fas fa-chart-line mr-2 text-[#49B1F5]' />
        <span>网站资讯</span>
      </div>

      <div className='text-sm space-y-2 text-[var(--bf-text)]'>
        <div className='flex justify-between items-center'>
          <span>文章数目 :</span>
          <span className='font-medium'>{postCount ?? 0}</span>
        </div>

        {runDays !== null && (
          <div className='flex justify-between items-center'>
            <span>已运行时间 :</span>
            <span className='font-medium'>{runDays} 天</span>
          </div>
        )}

        <div className='hidden busuanzi_container_site_uv'>
          <div className='flex justify-between items-center'>
            <span>本站访客数 :</span>
            <span className='busuanzi_value_site_uv font-medium'>-</span>
          </div>
        </div>

        <div className='hidden busuanzi_container_site_pv'>
          <div className='flex justify-between items-center'>
            <span>本站总访问量 :</span>
            <span className='busuanzi_value_site_pv font-medium'>-</span>
          </div>
        </div>
      </div>
    </Card>
  )
}
