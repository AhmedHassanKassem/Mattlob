import { useEffect, useRef, ReactNode } from 'react'

interface ScrollAnimationProps {
    children: ReactNode
    animation?: 'fade-up' | 'fade-down' | 'fade-left' | 'fade-right' | 'scale' | 'fade'
    delay?: number
    duration?: number
    className?: string
}

export default function ScrollAnimation({
    children,
    animation = 'fade-up',
    delay = 0,
    duration = 600,
    className = ''
}: ScrollAnimationProps) {
    const elementRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            entry.target.classList.add('animate-in')
                        }, delay)
                    }
                })
            },
            {
                threshold: 0.1,
                rootMargin: '0px 0px -100px 0px'
            }
        )

        if (elementRef.current) {
            observer.observe(elementRef.current)
        }

        return () => {
            if (elementRef.current) {
                observer.unobserve(elementRef.current)
            }
        }
    }, [delay])

    const getAnimationClass = () => {
        switch (animation) {
            case 'fade-up':
                return 'animate-fade-up'
            case 'fade-down':
                return 'animate-fade-down'
            case 'fade-left':
                return 'animate-fade-left'
            case 'fade-right':
                return 'animate-fade-right'
            case 'scale':
                return 'animate-scale'
            case 'fade':
                return 'animate-fade'
            default:
                return 'animate-fade-up'
        }
    }

    return (
        <div
            ref={elementRef}
            className={`${getAnimationClass()} ${className}`}
            style={{
                '--animation-duration': `${duration}ms`
            } as React.CSSProperties}
        >
            {children}
        </div>
    )
}
