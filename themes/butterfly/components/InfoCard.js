import LazyImage from '@/components/LazyImage'
import { siteConfig } from '@/lib/config'
import { useRouter } from 'next/router'
import CONFIG from '../config'
import Card from './Card'
import MenuGroupCard from './MenuGroupCard'
import SocialButton from './SocialButton'

/**
 * Butterfly 作者名片卡 (card-info: 110px 悬停旋转头像 + 统计栏 + Follow Me 弹跳渐变按钮 + 旋转社交图标)
 */
export function InfoCard(props) {
  const { className, siteInfo } = props
  const router = useRouter()

  const showFollowBtn = siteConfig('BUTTERFLY_FOLLOW_ME_ENABLE', true, CONFIG)
  const followText = siteConfig('BUTTERFLY_FOLLOW_ME_TEXT', 'Follow Me', CONFIG)
  const followUrl =
    siteConfig('BUTTERFLY_FOLLOW_ME_URL', '', CONFIG) ||
    siteConfig('CONTACT_GITHUB') ||
    siteConfig('LINK') ||
    '/'

  return (
    <Card className={className}>
      <div
        className='flex justify-center items-center pt-1 pb-3 cursor-pointer'
        onClick={() => router.push('/')}>
        <LazyImage
          src={siteInfo?.icon}
          className='rounded-full bf-avatar-spin object-cover w-[110px] h-[110px]'
          width={110}
          height={110}
          alt={siteConfig('AUTHOR')}
        />
      </div>

      <div className='font-medium text-center text-[1.45em] text-[var(--bf-title)]'>
        {siteConfig('AUTHOR')}
      </div>

      {siteConfig('BIO') && (
        <div className='text-sm text-center text-[var(--bf-text)] opacity-85 mt-1 mb-2'>
          {siteConfig('BIO')}
        </div>
      )}

      {/* 文章 / 标签 / 分类 三栏数据 */}
      <MenuGroupCard {...props} />

      {/* Butterfly 标志性 Follow Me 按钮 */}
      {showFollowBtn && (
        <a
          id='card-info-btn'
          href={followUrl}
          target={followUrl.startsWith('http') ? '_blank' : '_self'}
          rel='noopener noreferrer'
          className='block w-full mt-3 text-center text-sm font-medium cursor-pointer'>
          <i className='fab fa-github mr-2' />
          <span>{followText}</span>
        </a>
      )}

      {/* 社交图标行 */}
      <div className='mt-3 bf-social-spin'>
        <SocialButton />
      </div>
    </Card>
  )
}
