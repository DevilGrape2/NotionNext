import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'

/**
 * Butterfly 顶部路由切换细进度条（复刻原站 Pjax 加载反馈）
 */
export default function RouteProgressBar() {
  const router = useRouter()
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let timer
    const start = () => {
      clearInterval(timer)
      setVisible(true)
      setProgress(25)
      timer = setInterval(() => {
        setProgress(p => (p < 88 ? p + Math.max(2, (90 - p) * 0.15) : p))
      }, 150)
    }
    const done = () => {
      clearInterval(timer)
      setProgress(100)
      setTimeout(() => {
        setVisible(false)
        setProgress(0)
      }, 240)
    }

    router.events.on('routeChangeStart', start)
    router.events.on('routeChangeComplete', done)
    router.events.on('routeChangeError', done)
    return () => {
      clearInterval(timer)
      router.events.off('routeChangeStart', start)
      router.events.off('routeChangeComplete', done)
      router.events.off('routeChangeError', done)
    }
  }, [router.events])

  if (!visible) return null

  return (
    <div className='fixed top-0 left-0 right-0 z-[9999] h-[3px] pointer-events-none'>
      <div
        className='h-full bg-gradient-to-r from-[#49B1F5] via-[#00c4b6] to-[#FF7242] transition-all duration-200 ease-out shadow-[0_0_8px_rgba(73,177,245,0.6)]'
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
