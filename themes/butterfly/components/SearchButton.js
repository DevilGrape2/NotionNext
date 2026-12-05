import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { useHexoGlobal } from '..'

/**
 * Butterfly 顶部搜索按钮（支持 Algolia 或原生本地即时搜索弹窗）
 */
export default function SearchButton() {
  const { locale } = useGlobal()
  const { searchModal, localSearchModal } = useHexoGlobal()

  function handleSearch() {
    if (siteConfig('ALGOLIA_APP_ID') && searchModal?.current) {
      searchModal.current.openSearch()
    } else if (localSearchModal?.current) {
      localSearchModal.current.openSearch()
    }
  }

  return (
    <div
      onClick={handleSearch}
      title={locale.NAV.SEARCH}
      className='cursor-pointer hover:bg-black/10 rounded-full w-10 h-10 flex justify-center items-center duration-200 transition-all'>
      <i title={locale.NAV.SEARCH} className='fa-solid fa-magnifying-glass' />
    </div>
  )
}
