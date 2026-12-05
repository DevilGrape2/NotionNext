import SmartLink from '@/components/SmartLink'
import { useState } from 'react'

export const MenuItemDrop = ({ link }) => {
  const [show, changeShow] = useState(false)
  const hasSubMenu = link?.subMenus?.length > 0

  if (!link || !link.show) {
    return null
  }

  return (
    <div
      className='relative mx-2 text-sm font-medium'
      onMouseOver={() => changeShow(true)}
      onMouseOut={() => changeShow(false)}>
      {!hasSubMenu && (
        <SmartLink
          href={link?.href}
          target={link?.target}
          className='bf-nav-item px-1.5 py-1 inline-flex items-center gap-1.5 no-underline'>
          {link?.icon && <i className={link?.icon} />}
          <span>{link?.name}</span>
        </SmartLink>
      )}

      {hasSubMenu && (
        <div className='cursor-pointer bf-nav-item px-1.5 py-1 inline-flex items-center gap-1.5 relative'>
          {link?.icon && <i className={link?.icon} />}
          <span>{link?.name}</span>
          <i
            className={`fa fa-angle-down text-xs transition-transform duration-300 ${
              show ? 'rotate-180' : 'rotate-0'
            }`}
          />
          {show && (
            <div className='absolute w-full h-4 -bottom-3 left-0 bg-transparent z-30' />
          )}
        </div>
      )}

      {hasSubMenu && (
        <ul
          className={`${
            show
              ? 'visible opacity-100 top-9 pointer-events-auto'
              : 'invisible opacity-0 top-12 pointer-events-none'
          } min-w-[130px] bf-card py-1.5 overflow-hidden text-[#4C4948] dark:text-gray-200 transition-all duration-200 z-30 absolute left-0`}>
          {link.subMenus.map((sLink, index) => (
            <li
              key={index}
              className='cursor-pointer hover:bg-[#49B1F5] hover:text-white transition-colors duration-200 py-1.5 px-4'>
              <SmartLink
                href={sLink.href}
                target={link?.target}
                className='flex items-center gap-2 text-sm whitespace-nowrap'>
                {sLink?.icon && <i className={sLink.icon} />}
                <span>{sLink.title}</span>
              </SmartLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
