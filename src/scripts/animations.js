// Optimized GSAP Animation System
// Centralized batching for 60FPS performance

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Performance optimizations
gsap.ticker.lagSmoothing(0);
ScrollTrigger.config({
    autoRefreshEvents: "visibilitychange,DOMContentLoaded,load",
    anticipatePin: 1,
});

class AnimationController {
    constructor() {
        this.init();
    }

    init() {
        // Wait for Astro page load
        document.addEventListener('astro:page-load', () => {
            this.setupAnimations();
            ScrollTrigger.refresh();
        });

        // Initial setup for first load
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupAnimations();
                ScrollTrigger.refresh();
            });
        } else {
            this.setupAnimations();
            ScrollTrigger.refresh();
        }
    }

    setupAnimations() {
        this.heroAnimations();
        this.batchCardAnimations();
        this.batchImageAnimations();
        this.navbarAnimation();
    }

    heroAnimations() {
        const heroContent = document.querySelector('.hero-content');
        if (!heroContent) return;

        const elements = heroContent.children;
        if (elements.length === 0) return;

        gsap.set(elements, {
            y: 60,
            opacity: 0,
            force3D: true,
        });

        gsap.to(elements, {
            y: 0,
            opacity: 1,
            duration: 1.2,
            stagger: 0.2,
            ease: "power3.out",
            delay: 0.5,
            force3D: true,
        });
    }

    batchCardAnimations() {
        // Batch all card animations together for performance
        const cardSelectors = [
            '.services-item',
            '.digital-service-item',
            '.venue-card',
            '.faq-item',
            '.location-item'
        ];

        cardSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            if (elements.length === 0) return;

            // Use ScrollTrigger.batch for optimal performance
            ScrollTrigger.batch(elements, {
                onEnter: (elements) => {
                    gsap.set(elements, {
                        y: 40,
                        opacity: 0,
                        force3D: true,
                    });

                    gsap.to(elements, {
                        y: 0,
                        opacity: 1,
                        duration: 0.6,
                        stagger: 0.1,
                        ease: "power2.out",
                        force3D: true,
                    });
                },
                onLeave: (elements) => {
                    gsap.to(elements, {
                        y: -40,
                        opacity: 0,
                        duration: 0.3,
                        stagger: 0.05,
                        force3D: true,
                    });
                },
                onEnterBack: (elements) => {
                    gsap.to(elements, {
                        y: 0,
                        opacity: 1,
                        duration: 0.6,
                        stagger: 0.1,
                        ease: "power2.out",
                        force3D: true,
                    });
                },
                start: "top 85%",
                end: "bottom 15%",
            });
        });
    }

    batchImageAnimations() {
        // Batch image animations
        const imageSelectors = [
            '.featured-image',
            '.hero-image',
            '.section-image'
        ];

        imageSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            if (elements.length === 0) return;

            ScrollTrigger.batch(elements, {
                onEnter: (elements) => {
                    gsap.set(elements, {
                        scale: 0.95,
                        opacity: 0,
                        force3D: true,
                    });

                    gsap.to(elements, {
                        scale: 1,
                        opacity: 1,
                        duration: 0.8,
                        ease: "power2.out",
                        force3D: true,
                    });
                },
                start: "top 85%",
            });
        });
    }

    navbarAnimation() {
        const navbar = document.querySelector('nav');
        if (!navbar) return;

        // Navbar scroll behavior
        let lastScrollY = 0;
        let ticking = false;

        const updateNavbar = () => {
            const scrollY = window.scrollY;

            if (scrollY > lastScrollY && scrollY > 100) {
                // Scrolling down
                gsap.to(navbar, {
                    y: -100,
                    duration: 0.3,
                    ease: "power2.out",
                    force3D: true,
                });
            } else {
                // Scrolling up
                gsap.to(navbar, {
                    y: 0,
                    duration: 0.3,
                    ease: "power2.out",
                    force3D: true,
                });
            }

            lastScrollY = scrollY;
            ticking = false;
        };

        const requestTick = () => {
            if (!ticking) {
                requestAnimationFrame(updateNavbar);
                ticking = true;
            }
        };

        window.addEventListener('scroll', requestTick, { passive: true });
    }

    // Cleanup method for page transitions
    cleanup() {
        ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    }
}

// Initialize animation controller
const animationController = new AnimationController();

// Cleanup on page unload for Astro transitions
document.addEventListener('astro:before-preparation', () => {
    animationController.cleanup();
});

export default animationController;