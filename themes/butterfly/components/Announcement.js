import { useGlobal } from '@/lib/global'
import dynamic from 'next/dynamic'
import Card from './Card'

const NotionPage = dynamic(() => import('@/components/NotionPage'))

/**
 * Butterfly 公告栏卡片（带 #F47466 摇晃小喇叭动画）
 */
const Announcement = ({ post, className }) => {
  const { locale } = useGlobal()
  if (!post?.blockMap) return null

  return (
    <Card className={className}>
      <div className='flex items-center text-[1.1em] font-medium text-[var(--bf-title)] mb-2'>
        <i className='mr-2 fas fa-bullhorn bf-horn-shake' />
        <span>{post?.title || locale.COMMON.ANNOUNCEMENT}</span>
      </div>
      <div id='announcement-content' className='text-sm leading-relaxed'>
        <NotionPage post={post} />
      </div>
    </Card>
  )
}

export default Announcement
