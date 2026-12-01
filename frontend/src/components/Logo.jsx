import { Link } from 'react-router'

export default function Logo({ a = '/' }) {
  return (
    <Link to={a} className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900">
      <img src="/favicon.svg" alt="" className="size-8 rounded-lg shadow-sm shadow-marca-600/30" />
      ShopCloud
    </Link>
  )
}
