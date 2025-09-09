$(document).ready(function() {
    // Simple Product Image Zoom - J.Crew Style
    class ProductImageZoom {
        constructor() {
            this.touchDevice = this.isTouchDevice();
            this.imageCache = {}; // Cache for preloaded images
            this.zoomSettings = {
                on: 'click',
                magnify: 2, // 2x zoom - more subtle
                touch: true, // Always enable touch support
                duration: 120, // Fast transition
                cursor: this.touchDevice ? 'pointer' : 'zoom-in',
                // Add mobile-specific options
                callback: () => {
                    if (this.touchDevice) {
                        console.log('Mobile zoom activated');
                    }
                }
            };
            
            this.init();
        }
        
        isTouchDevice() {
            return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        }
        
        init() {
            if (this.touchDevice) {
                $('body').addClass('touch-device');
                $('#touch-indicator').show(); // Show touch device indicator
                console.log('Touch device detected - mobile zoom enabled');
            }
            
            // Start preloading all high-res images immediately
            this.preloadAllImages();
            
            this.initializeZoom();
        }
        
        preloadAllImages() {
            // Preload all high-res images on page load for instant zoom
            $('.zoom-trigger img[lgimg]').each((index, img) => {
                const lgImg = $(img).attr('lgimg');
                if (lgImg) {
                    this.preloadHighResImage(lgImg);
                }
            });
        }
        
        initializeZoom() {
            // Destroy any existing zoom on all images
            $('.zoom-trigger').trigger('zoom.destroy');
            
            // Clean up existing mobile event handlers
            $('.zoom-trigger').off('.mobileZoom');
            
            // Only initialize zoom on the current active slide
            const $currentSlide = $('.main-image-slider .slick-current .zoom-trigger');
            if ($currentSlide.length > 0) {
                const $img = $currentSlide.find('img');
                
                // Get image URLs
                const regularImg = $img.attr('src');
                const lgImg = $img.attr('lgimg');
                
                console.log('Initializing zoom for current slide:', {
                    regular: regularImg,
                    highRes: lgImg,
                    using: lgImg || regularImg
                });
                
                // Preload high-res image for instant zoom
                const showLoading = !this.imageCache[lgImg || regularImg];
                this.preloadHighResImage(lgImg || regularImg, () => {
                    // Set up zoom with pre-loaded high-res image
                    const zoomSettings = {
                        ...this.zoomSettings,
                        url: lgImg || regularImg,
                        // Enhanced mobile settings
                        onZoomIn: () => {
                            console.log('Zoom IN activated');
                            if (this.touchDevice) {
                                console.log('Mobile: Zoom enabled - you can now pan with your finger');
                            }
                        },
                        onZoomOut: () => {
                            console.log('Zoom OUT activated');
                            if (this.touchDevice) {
                                console.log('Mobile: Zoom disabled - tap image to zoom again');
                            }
                        }
                    };
                    
                    $currentSlide.zoom(zoomSettings);
                    
                    // Add mobile support
                    if (this.touchDevice) {
                        this.addMobileSupport($currentSlide);
                    }
                    
                    console.log('Zoom initialized with preloaded image');
                }, showLoading);
                
                // Also preload next/previous slide images in background
                this.preloadAdjacentImages();
                
            } else {
                // Fallback for single image (no carousel)
                const $zoomTrigger = $('.zoom-trigger').first();
                const $img = $zoomTrigger.find('img');
                
                if ($zoomTrigger.length > 0 && $img.length > 0) {
                    const regularImg = $img.attr('src');
                    const lgImg = $img.attr('lgimg');
                    
                    // Preload and setup zoom
                    const showLoading = !this.imageCache[lgImg || regularImg];
                    this.preloadHighResImage(lgImg || regularImg, () => {
                        const zoomSettings = {
                            ...this.zoomSettings,
                            url: lgImg || regularImg,
                            // Enhanced mobile settings
                            onZoomIn: () => {
                                console.log('Single image: Zoom IN activated');
                                if (this.touchDevice) {
                                    console.log('Mobile: Zoom enabled - you can now pan with your finger');
                                }
                            },
                            onZoomOut: () => {
                                console.log('Single image: Zoom OUT activated');
                                if (this.touchDevice) {
                                    console.log('Mobile: Zoom disabled - tap image to zoom again');
                                }
                            }
                        };
                        
                        $zoomTrigger.zoom(zoomSettings);
                        
                        if (this.touchDevice) {
                            this.addMobileSupport($zoomTrigger);
                        }
                        
                        console.log('Single image zoom initialized with preloaded image');
                    }, showLoading);
                }
            }
        }
        
        preloadHighResImage(imageUrl, callback, showLoading = false) {
            if (!imageUrl) {
                callback && callback();
                return;
            }
            
            // Check if image is already cached
            if (this.imageCache && this.imageCache[imageUrl]) {
                console.log('Using cached high-res image:', imageUrl);
                callback && callback();
                return;
            }
            
            // Initialize cache if not exists
            if (!this.imageCache) {
                this.imageCache = {};
            }
            
            // Show loading indicator if requested
            if (showLoading) {
                this.showLoadingIndicator();
            }
            
            console.log('Preloading high-res image:', imageUrl);
            
            const img = new Image();
            img.onload = () => {
                this.imageCache[imageUrl] = true;
                console.log('High-res image preloaded successfully:', imageUrl);
                
                // Hide loading indicator
                if (showLoading) {
                    this.hideLoadingIndicator();
                }
                
                callback && callback();
            };
            img.onerror = () => {
                console.warn('Failed to preload high-res image:', imageUrl);
                
                // Hide loading indicator
                if (showLoading) {
                    this.hideLoadingIndicator();
                }
                
                callback && callback(); // Continue anyway
            };
            img.src = imageUrl;
        }
        
        showLoadingIndicator() {
            const $currentSlide = $('.main-image-slider .slick-current');
            const $loadingIndicator = $currentSlide.find('.zoom-loading');
            $loadingIndicator.addClass('active');
        }
        
        hideLoadingIndicator() {
            $('.zoom-loading').removeClass('active');
        }
        
        preloadAdjacentImages() {
            // Preload next and previous slide high-res images for instant navigation
            const $allSlides = $('.main-image-slider .slide');
            const $currentSlide = $('.main-image-slider .slick-current');
            const currentIndex = $allSlides.index($currentSlide);
            
            // Preload next slide
            const nextIndex = (currentIndex + 1) % $allSlides.length;
            const $nextSlide = $allSlides.eq(nextIndex);
            const nextLgImg = $nextSlide.find('img').attr('lgimg');
            if (nextLgImg) {
                this.preloadHighResImage(nextLgImg);
            }
            
            // Preload previous slide
            const prevIndex = currentIndex === 0 ? $allSlides.length - 1 : currentIndex - 1;
            const $prevSlide = $allSlides.eq(prevIndex);
            const prevLgImg = $prevSlide.find('img').attr('lgimg');
            if (prevLgImg) {
                this.preloadHighResImage(prevLgImg);
            }
        }
        
        addMobileSupport($element) {
            if (!this.touchDevice) return;
            
            // Enhanced mobile support that works with jQuery Zoom
            this.setupTouchEvents($element);
            
            // Optional Hammer.js for advanced gestures
            if (typeof Hammer !== 'undefined') {
                this.setupHammerJS($element);
            }
        }
        
        setupTouchEvents($element) {
            // Let jQuery Zoom handle the basic touch events, but add our enhancements
            let touchStartTime = 0;
            let touchMoved = false;
            let startX = 0;
            let startY = 0;
            let isPanning = false;
            
            // Handle touch start for enhanced tracking
            $element.on('touchstart.mobileZoom', (e) => {
                touchStartTime = Date.now();
                touchMoved = false;
                isPanning = false;
                
                if (e.originalEvent.touches.length === 1) {
                    const touch = e.originalEvent.touches[0];
                    startX = touch.clientX;
                    startY = touch.clientY;
                    
                    // Check if we're touching a zoomed image
                    const $zoomImg = $element.find('.zoom-img');
                    if ($zoomImg.length > 0 && $zoomImg.is(':visible')) {
                        isPanning = true;
                        console.log('Mobile: Ready to pan zoomed image');
                    }
                }
            });
            
            // Track movement for pan detection
            $element.on('touchmove.mobileZoom', (e) => {
                if (e.originalEvent.touches.length === 1) {
                    const touch = e.originalEvent.touches[0];
                    const deltaX = Math.abs(touch.clientX - startX);
                    const deltaY = Math.abs(touch.clientY - startY);
                    
                    // If moved more than 10px, consider it a move
                    if (deltaX > 10 || deltaY > 10) {
                        touchMoved = true;
                        
                        // If we're in a zoomed state, allow panning
                        if (isPanning) {
                            // Let the user pan the zoomed image
                            // jQuery Zoom should handle this automatically
                            console.log('Mobile: Panning in progress');
                        }
                    }
                }
            });
            
            // Enhanced touch end handling
            $element.on('touchend.mobileZoom', (e) => {
                const touchDuration = Date.now() - touchStartTime;
                
                // Only process single finger taps that were quick and didn't move much
                if (!touchMoved && touchDuration < 500 && e.originalEvent.changedTouches.length === 1) {
                    
                    // Check if we're already zoomed by looking for zoom-img element
                    const $zoomImg = $element.find('.zoom-img');
                    
                    if ($zoomImg.length > 0 && $zoomImg.is(':visible')) {
                        // We're zoomed in, tapping should zoom out
                        console.log('Mobile: Tap detected on zoomed image - zooming out');
                        // Trigger zoom out by simulating a click outside the zoom area
                        setTimeout(() => {
                            $element.trigger('click');
                        }, 50);
                    } else {
                        // We're not zoomed, tapping should zoom in
                        console.log('Mobile: Tap detected on normal image - zooming in');
                        // Let jQuery Zoom handle the tap naturally
                    }
                }
                
                // Reset states
                isPanning = false;
                touchMoved = false;
            });
        }
        
        setupHammerJS($element) {
            const element = $element[0];
            if (element._hammer) return; // Prevent multiple instances
            
            const hammer = new Hammer(element);
            element._hammer = hammer;
            
            // Configure Hammer.js
            hammer.get('pan').set({ 
                direction: Hammer.DIRECTION_ALL,
                threshold: 10 
            });
            hammer.get('pinch').set({ enable: true });
            hammer.get('tap').set({ enable: false }); // Disable Hammer tap to avoid conflicts
            
            let initialScale = 2; // Start with current zoom level
            let currentScale = 2;
            
            // Pinch to zoom (additional zoom control)
            hammer.on('pinchstart', (e) => {
                const $zoomImg = $element.find('.zoom-img');
                if ($zoomImg.length > 0) {
                    e.preventDefault();
                    initialScale = currentScale;
                }
            });
            
            hammer.on('pinchmove', (e) => {
                const $zoomImg = $element.find('.zoom-img');
                if ($zoomImg.length > 0) {
                    e.preventDefault();
                    currentScale = Math.max(1.5, Math.min(4, initialScale * e.scale));
                    
                    // Apply transform to zoom image
                    $zoomImg.css({
                        'transform': `scale(${currentScale / 2})`, // Adjust since base is already 2x
                        'transform-origin': 'center center'
                    });
                }
            });
            
            // Pan gesture for moving around zoomed image
            hammer.on('panstart', (e) => {
                const $zoomImg = $element.find('.zoom-img');
                if ($zoomImg.length > 0) {
                    e.preventDefault();
                    $zoomImg.addClass('dragging');
                }
            });
            
            hammer.on('panmove', (e) => {
                const $zoomImg = $element.find('.zoom-img');
                if ($zoomImg.length > 0) {
                    e.preventDefault();
                    
                    // Get current transform and apply pan offset
                    const currentTransform = $zoomImg.css('transform');
                    $zoomImg.css({
                        'transform': `${currentTransform} translate(${e.deltaX}px, ${e.deltaY}px)`
                    });
                }
            });
            
            hammer.on('panend', (e) => {
                const $zoomImg = $element.find('.zoom-img');
                if ($zoomImg.length > 0) {
                    $zoomImg.removeClass('dragging');
                }
            });
        }
    }
    
    // Product Carousel Handler
    class ProductCarousel {
        constructor() {
            this.mainSlider = null;
            this.thumbSlider = null;
            this.init();
        }
        
        init() {
            this.initMainSlider();
            this.initThumbSlider();
            this.setupEventListeners();
        }
        
        initMainSlider() {
            this.mainSlider = $('.main-image-slider').slick({
                slidesToShow: 1,
                slidesToScroll: 1,
                arrows: true,
                fade: true,
                asNavFor: '.thumbnail-slider',
                prevArrow: '<button type="button" class="slick-prev">&larr;</button>',
                nextArrow: '<button type="button" class="slick-next">&rarr;</button>',
                responsive: [
                    {
                        breakpoint: 768,
                        settings: {
                            arrows: false,
                            dots: true
                        }
                    }
                ]
            });
        }
        
        initThumbSlider() {
            this.thumbSlider = $('.thumbnail-slider').slick({
                slidesToShow: 4,
                slidesToScroll: 1,
                asNavFor: '.main-image-slider',
                arrows: false,
                centerMode: false,
                focusOnSelect: true,
                responsive: [
                    {
                        breakpoint: 992,
                        settings: {
                            slidesToShow: 4
                        }
                    },
                    {
                        breakpoint: 768,
                        settings: {
                            slidesToShow: 3
                        }
                    },
                    {
                        breakpoint: 576,
                        settings: {
                            slidesToShow: 3
                        }
                    }
                ]
            });
        }
        
        setupEventListeners() {
            // Listen for slide changes to reinitialize zoom
            this.mainSlider.on('afterChange', (event, slick, currentSlide) => {
                console.log('Slide changed to:', currentSlide);
                if (window.productZoom) {
                    // Delay to ensure slide transition is complete
                    setTimeout(() => {
                        window.productZoom.initializeZoom();
                    }, 100);
                }
            });
        }
        
        // Method to update carousel images (for variation changes)
        updateImages(newImages) {
            // Destroy existing sliders
            if (this.mainSlider) {
                this.mainSlider.slick('unslick');
            }
            if (this.thumbSlider) {
                this.thumbSlider.slick('unslick');
            }
            
            // Update HTML with new images
            this.updateMainSliderHTML(newImages);
            this.updateThumbSliderHTML(newImages);
            
            // Reinitialize sliders
            this.initMainSlider();
            this.initThumbSlider();
            
            // Reinitialize zoom functionality
            if (window.productZoom) {
                setTimeout(() => {
                    window.productZoom.initializeZoom();
                }, 200);
            }
        }
        
        updateMainSliderHTML(images) {
            const mainSliderHTML = images.map(img => `
                <div class="slide">
                    <div class="main-image-container">
                        <a href="#" class="zoom-trigger">
                            <img src="${img.main}" lgimg="${img.large}" alt="${img.alt}">
                        </a>
                        <div class="zoom-loading">Loading...</div>
                    </div>
                </div>
            `).join('');
            
            $('.main-image-slider').html(mainSliderHTML);
        }
        
        updateThumbSliderHTML(images) {
            const thumbSliderHTML = images.map(img => `
                <div class="thumb">
                    <img src="${img.thumb}" alt="${img.alt}">
                </div>
            `).join('');
            
            $('.thumbnail-slider').html(thumbSliderHTML);
        }
    }
    
    // Product Variations (for demo)
    class ProductVariations {
        constructor() {
            this.variations = this.getVariationData();
            this.init();
        }
        
        init() {
            this.setupEventListeners();
        }
        
        setupEventListeners() {
            $('.variation-btn').on('click', (e) => {
                e.preventDefault();
                const $btn = $(e.currentTarget);
                const variation = $btn.data('variation');
                
                this.selectVariation($btn, variation);
            });
        }
        
        selectVariation($btn, variation) {
            // Update button states
            $('.variation-btn').removeClass('active');
            $btn.addClass('active');
            
            // Update images based on variation
            if (this.variations[variation] && window.productCarousel) {
                window.productCarousel.updateImages(this.variations[variation].images);
            }
            
            console.log(`Selected variation: ${variation}`);
        }
        
        getVariationData() {
            return {
                black: {
                    images: [
                        {
                            main: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop&crop=center',
                            large: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&h=1200&fit=crop&crop=center',
                            thumb: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&h=100&fit=crop&crop=center',
                            alt: 'Black Headphones - View 1'
                        },
                        {
                            main: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&h=600&fit=crop&crop=center',
                            large: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=1200&h=1200&fit=crop&crop=center',
                            thumb: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=100&h=100&fit=crop&crop=center',
                            alt: 'Black Headphones - View 2'
                        },
                        {
                            main: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&h=600&fit=crop&crop=center',
                            large: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=1200&h=1200&fit=crop&crop=center',
                            thumb: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=100&h=100&fit=crop&crop=center',
                            alt: 'Black Headphones - View 3'
                        },
                        {
                            main: 'https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?w=600&h=600&fit=crop&crop=center',
                            large: 'https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?w=1200&h=1200&fit=crop&crop=center',
                            thumb: 'https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?w=100&h=100&fit=crop&crop=center',
                            alt: 'Black Headphones - View 4'
                        },
                        {
                            main: 'https://images.unsplash.com/photo-1487215078519-e21cc028cb29?w=600&h=600&fit=crop&crop=center',
                            large: 'https://images.unsplash.com/photo-1487215078519-e21cc028cb29?w=1200&h=1200&fit=crop&crop=center',
                            thumb: 'https://images.unsplash.com/photo-1487215078519-e21cc028cb29?w=100&h=100&fit=crop&crop=center',
                            alt: 'Black Headphones - View 5'
                        }
                    ]
                },
                white: {
                    images: [
                        {
                            main: 'https://images.unsplash.com/photo-1613040809024-b4ef7ba99bc3?w=600&h=600&fit=crop&crop=center',
                            large: 'https://images.unsplash.com/photo-1613040809024-b4ef7ba99bc3?w=1200&h=1200&fit=crop&crop=center',
                            thumb: 'https://images.unsplash.com/photo-1613040809024-b4ef7ba99bc3?w=100&h=100&fit=crop&crop=center',
                            alt: 'White Headphones - View 1'
                        },
                        {
                            main: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600&h=600&fit=crop&crop=center',
                            large: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=1200&h=1200&fit=crop&crop=center',
                            thumb: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=100&h=100&fit=crop&crop=center',
                            alt: 'White Headphones - View 2'
                        },
                        {
                            main: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&h=600&fit=crop&crop=center',
                            large: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=1200&h=1200&fit=crop&crop=center',
                            thumb: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=100&h=100&fit=crop&crop=center',
                            alt: 'White Headphones - View 3'
                        }
                    ]
                },
                blue: {
                    images: [
                        {
                            main: 'https://images.unsplash.com/photo-1564466809058-bf4114613385?w=600&h=600&fit=crop&crop=center',
                            large: 'https://images.unsplash.com/photo-1564466809058-bf4114613385?w=1200&h=1200&fit=crop&crop=center',
                            thumb: 'https://images.unsplash.com/photo-1564466809058-bf4114613385?w=100&h=100&fit=crop&crop=center',
                            alt: 'Blue Headphones - View 1'
                        },
                        {
                            main: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600&h=600&fit=crop&crop=center',
                            large: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=1200&h=1200&fit=crop&crop=center',
                            thumb: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=100&h=100&fit=crop&crop=center',
                            alt: 'Blue Headphones - View 2'
                        },
                        {
                            main: 'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?w=600&h=600&fit=crop&crop=center',
                            large: 'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?w=1200&h=1200&fit=crop&crop=center',
                            thumb: 'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?w=100&h=100&fit=crop&crop=center',
                            alt: 'Blue Headphones - View 3'
                        }
                    ]
                }
            };
        }
    }
    
    // Quantity Controls
    function setupQuantityControls() {
        $('#increase-qty').on('click', function() {
            const $qty = $('#quantity');
            const currentVal = parseInt($qty.val());
            const max = parseInt($qty.attr('max'));
            
            if (currentVal < max) {
                $qty.val(currentVal + 1);
            }
        });
        
        $('#decrease-qty').on('click', function() {
            const $qty = $('#quantity');
            const currentVal = parseInt($qty.val());
            const min = parseInt($qty.attr('min'));
            
            if (currentVal > min) {
                $qty.val(currentVal - 1);
            }
        });
        
        $('#quantity').on('change', function() {
            const $this = $(this);
            const val = parseInt($this.val());
            const min = parseInt($this.attr('min'));
            const max = parseInt($this.attr('max'));
            
            if (val < min) $this.val(min);
            if (val > max) $this.val(max);
        });
    }
    
    // Initialize everything
    function initializeApp() {
        console.log('Initializing Product Detail Page with Carousel...');
        
        // Initialize components
        window.productCarousel = new ProductCarousel();
        window.productZoom = new ProductImageZoom();
        window.productVariations = new ProductVariations();
        
        // Setup other controls
        setupQuantityControls();
        
        console.log('Product Detail Page with Carousel initialized successfully!');
    }
    
    // Start the application
    initializeApp();
});