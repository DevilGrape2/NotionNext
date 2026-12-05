import { BeiAnGongAn } from '@/components/BeiAnGongAn'
import BeiAnSite from '@/components/BeiAnSite'
import { siteConfig } from '@/lib/config'
import CONFIG from '../config'

/**
 * Butterfly 经典页脚（支持头图背景遮罩或标志性天蓝渐变背景）
 */
const Footer = ({ title, siteInfo }) => {
  const currentYear = new Date().getFullYear()
  const since = siteConfig('SINCE')
  const copyrightDate =
    since && parseInt(since) < currentYear
      ? `${since} - ${currentYear}`
      : `${currentYear}`

  const footerCoverUrl =
    siteConfig('BUTTERFLY_HOME_BANNER_IMAGE', '', CONFIG) || siteInfo?.pageCover
  const useCoverFooter =
    siteConfig('BUTTERFLY_FOOTER_COVER', true, CONFIG) && Boolean(footerCoverUrl)

  return (
    <footer
      id='footer'
      style={
        useCoverFooter
          ? {
              backgroundImage: `url(${footerCoverUrl})`,
              backgroundPosition: 'bottom center',
              backgroundSize: 'cover'
            }
          : undefined
      }
      className={`relative z-10 w-full text-center text-white text-sm leading-7 overflow-hidden ${
        useCoverFooter
          ? ''
          : 'bg-gradient-to-r from-[#49B1F5] via-[#38a1db] to-[#00c4b6] dark:from-[#121212] dark:to-[#181818]'
      }`}>
      {useCoverFooter && <div className='absolute inset-0 bg-black/55' />}

      <div className='relative z-10 py-9 px-4 space-y-1 text-white/90'>
        <div>
          <span>©{copyrightDate} By </span>
          <a
            href={siteConfig('LINK') || '/'}
            className='font-semibold hover:text-[#49B1F5] transition-colors'>
            {siteConfig('AUTHOR')}
          </a>
        </div>

        <div className='text-xs text-white/85'>
          <span>Framework </span>
          <a
            href='https://github.com/tangly1024/NotionNext'
            target='_blank'
            rel='noreferrer'
            className='hover:underline'>
            NotionNext
          </a>
          <span className='mx-2'>|</span>
          <span>Theme </span>
          <a
            href='https://github.com/jerryc127/hexo-theme-butterfly'
            target='_blank'
            rel='noreferrer'
            className='hover:underline'>
            Butterfly 🦋
          </a>
        </div>

        <div className='text-xs space-x-2'>
          <BeiAnSite />
          <BeiAnGongAn />
        </div>

        {title && (
          <div className='text-xs text-white/75'>
            {title}
            {siteConfig('BIO') ? ` · ${siteConfig('BIO')}` : ''}
          </div>
        )}
      </div>
    </footer>
  )
}

export default Footer
