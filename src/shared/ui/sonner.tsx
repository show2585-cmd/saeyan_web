import { CircleCheckIcon, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon } from 'lucide-react'
import { Toaster as Sonner, toast, type ToasterProps } from 'sonner'

import { site } from '@/shared/config'

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="system"
      className="toaster group"
      // 문의 페이지 하단 금액 바와 겹치지 않게 헤더(64px) 바로 아래에 띄움
      position="top-center"
      offset={{ top: 80 }}
      mobileOffset={{ top: 76 }}
      icons={{
        success: <CircleCheckIcon className="text-mint-deep size-5" />,
        info: <InfoIcon className="text-mint-deep size-5" />,
        warning: <TriangleAlertIcon className="size-5 text-amber-600" />,
        error: <OctagonXIcon className="text-destructive size-5" />,
        loading: <Loader2Icon className="size-5 animate-spin" />,
      }}
      style={
        {
          // sonner 기본 시스템 폰트 대신 사이트 본문 폰트
          fontFamily: 'var(--font-sans)',
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          '--border-radius': '1rem',
          '--width': '340px',
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            'cn-toast gap-3! px-4! py-3.5! shadow-[0_16px_40px_-16px_rgb(31_43_43/0.35)]! dark:shadow-[0_16px_40px_-16px_rgb(0_0_0/0.7)]!',
          icon: 'm-0! size-auto! self-start',
          title: 'font-heading text-[15px]! font-semibold! leading-snug!',
          description: 'text-muted-foreground! text-[13px]! leading-relaxed! mt-0.5',
        },
      }}
      {...props}
    />
  )
}

/** 아직 준비 중인 기능을 눌렀을 때. 같은 토스트가 겹쳐 쌓이지 않게 id를 고정 */
function toastComingSoon(description = '아트머그 작가 페이지를 준비하고 있어요. 조금만 기다려 주세요.') {
  toast('Coming soon', {
    id: 'coming-soon',
    description,
    icon: (
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-full p-[2px]"
        style={{ background: 'var(--hair)' }}
      >
        <img src={site.profileImage} alt="" className="bg-background size-full rounded-full object-cover" />
      </span>
    ),
  })
}

export { Toaster, toastComingSoon }
