import SmartLink from '@/components/SmartLink'
import { useMemo } from 'react'
import Card from './Card'

const CN_MONTHS = [
  '一月',
  '二月',
  '三月',
  '四月',
  '五月',
  '六月',
  '七月',
  '八月',
  '九月',
  '十月',
  '十一月',
  '十二月'
]

/**
 * Butterfly 侧边栏「归档」卡片（按年月聚合文章数量，复刻 .card-archives）
 */
export function ArchiveCard({ allNavPages, posts, latestPosts }) {
  const buckets = useMemo(() => {
    const source =
      (allNavPages?.length ? allNavPages : null) ||
      (posts?.length ? posts : null) ||
      latestPosts ||
      []
    const map = new Map()
    source.forEach(item => {
      if (item?.type && item.type !== 'Post') return
      const rawDate = item?.publishDay || item?.publishDate
      if (!rawDate) return
      const d = new Date(rawDate)
      if (Number.isNaN(d.getTime())) return
      const y = d.getFullYear()
      const m = d.getMonth()
      const key = `${y}-${String(m + 1).padStart(2, '0')}`
      const label = `${CN_MONTHS[m]} ${y}`
      const prev = map.get(key)
      map.set(key, { key, label, count: (prev?.count || 0) + 1 })
    })
    return Array.from(map.values())
      .sort((a, b) => b.key.localeCompare(a.key))
      .slice(0, 8)
  }, [allNavPages, posts, latestPosts])

  if (!buckets.length) return null

  return (
    <Card>
      <div className='flex items-center justify-between text-[1.1em] font-medium text-[var(--bf-title)] mb-2'>
        <span className='flex items-center'>
          <i className='fas fa-archive mr-2 text-[#49B1F5]' />
          <span>归档</span>
        </span>
      </div>
      <ul className='space-y-1 text-sm text-[var(--bf-text)]'>
        {buckets.map(item => (
          <li key={item.key}>
            <SmartLink
              href={`/archive#${item.key}`}
              className='flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-[#49B1F5]/10 hover:text-[#49B1F5] transition-colors'>
              <span>{item.label}</span>
              <span className='text-xs text-[var(--bf-meta)]'>{item.count}</span>
            </SmartLink>
          </li>
        ))}
      </ul>
    </Card>
  )
}
