class ImageSlider {
    constructor() {
        this.slider = document.getElementById('mainSlider');
        this.prevBtn = document.getElementById('prevSlide');
        this.nextBtn = document.getElementById('nextSlide');
        this.dotsContainer = document.getElementById('sliderDots');
        this.slides = this.slider ? this.slider.querySelectorAll('.slide') : [];
        this.currentSlide = 0;
        this.autoSlideInterval = null;
        
        if (this.slides.length > 0) {
            this.init();
        }
    }

    init() {
        this.createDots();
        this.showSlide(0);
        this.startAutoSlide();

        this.prevBtn.addEventListener('click', () => this.prevSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());

        this.dotsContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('dot')) {
                const slideIndex = parseInt(e.target.dataset.slide);
                this.showSlide(slideIndex);
            }
        });

        this.slider.addEventListener('mouseenter', () => this.stopAutoSlide());
        this.slider.addEventListener('mouseleave', () => this.startAutoSlide());

        this.setupTouchEvents();
    }

    createDots() {
        this.slides.forEach((_, index) => {
            const dot = document.createElement('div');
            dot.className = 'dot';
            dot.dataset.slide = index;
            this.dotsContainer.appendChild(dot);
        });
    }

    showSlide(index) {
        this.slides.forEach(slide => slide.classList.remove('active'));
        
        this.dotsContainer.querySelectorAll('.dot').forEach(dot => {
            dot.classList.remove('active');
        });

        this.slides[index].classList.add('active');
        this.dotsContainer.querySelectorAll('.dot')[index].classList.add('active');
        
        this.currentSlide = index;
    }

    nextSlide() {
        let nextIndex = this.currentSlide + 1;
        if (nextIndex >= this.slides.length) {
            nextIndex = 0;
        }
        this.showSlide(nextIndex);
    }

    prevSlide() {
        let prevIndex = this.currentSlide - 1;
        if (prevIndex < 0) {
            prevIndex = this.slides.length - 1;
        }
        this.showSlide(prevIndex);
    }

    startAutoSlide() {
        this.stopAutoSlide();
        this.autoSlideInterval = setInterval(() => {
            this.nextSlide();
        }, 3000);
    }

    stopAutoSlide() {
        if (this.autoSlideInterval) {
            clearInterval(this.autoSlideInterval);
            this.autoSlideInterval = null;
        }
    }

    setupTouchEvents() {
        let startX = 0;
        let endX = 0;

        this.slider.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
        });

        this.slider.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            this.handleSwipe(startX, endX);
        });
    }

    handleSwipe(startX, endX) {
        const diff = startX - endX;
        const swipeThreshold = 50;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                this.nextSlide();
            } else {
                this.prevSlide();
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    new ImageSlider();
});