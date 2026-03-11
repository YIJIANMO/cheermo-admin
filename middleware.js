import { NextResponse } from 'next/server';

export function middleware(req) {
  const authCookie = req.cookies.get('cheermo_auth');
  const { pathname } = req.nextUrl;

  // 🟢 绝对白名单：放行静态资源、前端调用的公用 API 和登录鉴权 API
  if (
    pathname.startsWith('/_next') || 
    pathname.startsWith('/uploads') || 
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/api/products') ||
    pathname.startsWith('/api/news') ||
    pathname.startsWith('/api/settings') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  // 🔴 核心拦截：没有 Cookie 且不是访问登录页，全部踢回 /login
  if (!authCookie && pathname !== '/login') {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // 🔵 防痴呆设计：已经登录了还访问登录页，直接跳转到控制台大盘
  if (authCookie && pathname === '/login') {
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
