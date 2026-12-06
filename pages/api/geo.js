/**
 * 基于请求头返回访客国家/地区代码（适配 EdgeOne / Cloudflare / Vercel 等边缘节点）
 */
export default function handler(req, res) {
  const headers = req.headers || {}
  const rawCountry =
    headers['x-eo-country'] ||
    headers['eo-country-code'] ||
    headers['cf-ipcountry'] ||
    headers['x-vercel-ip-country'] ||
    headers['x-country-code'] ||
    headers['x-appengine-country'] ||
    ''

  const country = String(rawCountry).trim().toUpperCase()
  const isCN = country === 'CN' ? true : country && country !== 'XX' ? false : null

  res.setHeader('Cache-Control', 'private, max-age=3600')
  res.status(200).json({ country: country || null, isCN })
}
