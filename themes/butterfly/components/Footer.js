import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import CONFIG from '../config'

/**
 * Butterfly 经典页脚（支持头图背景遮罩或标志性天蓝渐变背景，原生适配工信部 ICP 与公安联网备案展示）
 */
const Footer = ({ title, siteInfo }) => {
  useGlobal()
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

  // 国内备案信息：兼容 BEI_AN / BEI_AN_LINK / BEI_AN_GONGAN（及常见误写 BEI_AN_GONG_AN）
  const rawIcp = siteConfig('BEI_AN')
  const icpText = rawIcp ? String(rawIcp).trim() : ''
  const icpLink =
    String(siteConfig('BEI_AN_LINK') || '').trim() ||
    'https://beian.miit.gov.cn/'

  const rawGongAn =
    siteConfig('BEI_AN_GONGAN') || siteConfig('BEI_AN_GONG_AN') || ''
  const gongAnText = rawGongAn ? String(rawGongAn).trim() : ''
  const gongAnCode =
    gongAnText.match(/\d{6,}/)?.[0] || gongAnText.match(/\d+/)?.[0] || ''
  const gongAnLink = gongAnCode
    ? `https://beian.mps.gov.cn/#/query/webSearch?code=${gongAnCode}`
    : 'https://beian.mps.gov.cn/'

  const customFooterText = String(
    siteConfig('BUTTERFLY_FOOTER_CUSTOM_TEXT', '', CONFIG) || ''
  ).trim()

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

      <div className='relative z-10 py-9 px-4 space-y-1.5 text-white/90'>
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

        {customFooterText && (
          <div className='text-xs text-white/85'>{customFooterText}</div>
        )}

        {(icpText || gongAnText) && (
          <div className='flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-white/90 pt-0.5'>
            {icpText && (
              <a
                href={icpLink}
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center gap-1 hover:text-[#49B1F5] hover:underline transition-colors'>
                <i className='fas fa-shield-alt text-[11px] opacity-85' />
                <span>{icpText}</span>
              </a>
            )}

            {icpText && gongAnText && (
              <span className='opacity-50 select-none'>|</span>
            )}

            {gongAnText && (
              <a
                href={gongAnLink}
                target='_blank'
                rel='noopener noreferrer nofollow'
                className='inline-flex items-center gap-1 hover:text-[#49B1F5] hover:underline transition-colors'>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src='/images/gongan.png'
                  width={14}
                  height={14}
                  alt='公安备案图标'
                  className='inline-block w-[14px] h-[14px] object-contain flex-shrink-0'
                />
                <span>{gongAnText}</span>
              </a>
            )}
          </div>
        )}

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
