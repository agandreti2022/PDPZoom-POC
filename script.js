$(document).ready(function() {
    // Back to jQuery Zoom - Simplified and Working!
    class ProductImageZoom {
        constructor() {
            this.touchDevice = this.isTouchDevice();
            this.imageCache = {}; // Cache for preloaded images
            this.dragThreshold = 10; // Pixels to distinguish tap from drag
            
            this.init();
        }
        
        isTouchDevice() {
            return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        }
        
        init() {
            if (this.touchDevice) {
                $('body').addClass('touch-device');
                $('#touch-indicator').show();
                console.log('Touch device detected - jQuery Zoom with enhanced mobile support');
            }
            
            // Start preloading all high-res images
            this.preloadAllImages();
            
            this.initializeZoom();
        }
        
        preloadAllImages() {
            $('.zoom-trigger img[lgimg]').each((index, img) => {
                const lgImg = $(img).attr('lgimg');
                if (lgImg && !this.imageCache[lgImg]) {
                    this.preloadHighResImage(lgImg);
                }
            });
        }
        
        preloadHighResImage(imageUrl, callback, showLoading = false) {
            // Check if already cached
            if (this.imageCache[imageUrl]) {
                if (callback) callback();
                return;
            }
            
            if (showLoading) {
                this.showLoadingIndicator();
            }
            
            const img = new Image();
            img.onload = () => {
                this.imageCache[imageUrl] = true;
                if (showLoading) {
                    this.hideLoadingIndicator();
                }
                if (callback) callback();
                console.log('Preloaded:', imageUrl);
            };
            
            img.onerror = () => {
                console.error('Failed to preload:', imageUrl);
                if (showLoading) {
                    this.hideLoadingIndicator();
                }
                if (callback) callback(); // Continue anyway
            };
            
            img.src = imageUrl;
        }
        
        showLoadingIndicator() {
            $('.main-image-slider .slick-current .zoom-loading').addClass('show');
        }
        
        hideLoadingIndicator() {
            $('.zoom-loading').removeClass('show');
        }
        
        initializeZoom() {
            // Clean up any existing zoom
            $('.zoom-trigger').trigger('zoom.destroy');
            
            // Initialize on current slide or single image
            const $currentSlide = $('.main-image-slider .slick-current .zoom-trigger');
            if ($currentSlide.length > 0) {
                this.setupZoomTrigger($currentSlide);
            } else {
                const $singleImage = $('.zoom-trigger').first();
                if ($singleImage.length > 0) {
                    this.setupZoomTrigger($singleImage);
                }
            }
        }
        
        setupZoomTrigger($element) {
            const $img = $element.find('img');
            const regularImg = $img.attr('src');
            const lgImg = $img.attr('lgimg');
            const zoomImageUrl = lgImg || regularImg;
            
            console.log('Setting up jQuery Zoom for:', zoomImageUrl);
            
            // Preload high-res image
            const showLoading = !this.imageCache[zoomImageUrl];
            this.preloadHighResImage(zoomImageUrl, () => {
                // Set up jQuery Zoom
                const zoomSettings = {
                    on: 'click',
                    magnify: 2,
                    duration: 120,
                    cursor: this.touchDevice ? 'pointer' : 'zoom-in',
                    url: zoomImageUrl,
                    touch: false, // Disable jQuery Zoom's touch - we'll handle it better
                    onZoomIn: () => {
                        console.log('jQuery Zoom: Zoomed IN');
                        this.disableCarousel();
                        // Only add drag detection for desktop, mobile is handled separately
                        if (!this.touchDevice) {
                            this.addDragDetection($element);
                        }
                    },
                    onZoomOut: () => {
                        console.log('jQuery Zoom: Zoomed OUT');
                        this.enableCarousel();
                        if (!this.touchDevice) {
                            this.removeDragDetection($element);
                        }
                    }
                };
                
                $element.zoom(zoomSettings);
                
                // Add proper touch support for mobile devices
                if (this.touchDevice) {
                    this.addMobileTouchSupport($element);
                }
                
                console.log('jQuery Zoom ready');
            }, showLoading);
        }
        
        addDragDetection($element) {
            // Track dragging to prevent unwanted zoom-out on desktop
            let isDragging = false;
            let startX = 0;
            let startY = 0;
            
            $element.on('mousedown.dragdetect', (e) => {
                isDragging = false;
                startX = e.clientX;
                startY = e.clientY;
            });
            
            $element.on('mousemove.dragdetect', (e) => {
                const deltaX = Math.abs(e.clientX - startX);
                const deltaY = Math.abs(e.clientY - startY);
                
                if (deltaX > this.dragThreshold || deltaY > this.dragThreshold) {
                    isDragging = true;
                }
            });
            
            // Intercept clicks after dragging
            $element.on('click.dragdetect', (e) => {
                if (isDragging) {
                    console.log('Prevented zoom-out after drag');
                    e.stopImmediatePropagation();
                    e.preventDefault();
                    return false;
                }
            });
        }
        
        removeDragDetection($element) {
            $element.off('.dragdetect');
        }
        
        addMobileTouchSupport($element) {
            // Complete touch support for mobile - convert touches to clicks
            let touchStartTime = 0;
            let touchMoved = false;
            let startX = 0;
            let startY = 0;
            let isZoomed = false;
            
            const checkZoomState = () => {
                return $element.find('.zoom-img').length > 0;
            };
            
            // Prevent default touch behavior to avoid conflicts
            $element.on('touchstart.mobilezoom', (e) => {
                touchStartTime = Date.now();
                touchMoved = false;
                isZoomed = checkZoomState();
                
                if (e.originalEvent.touches.length === 1) {
                    const touch = e.originalEvent.touches[0];
                    startX = touch.clientX;
                    startY = touch.clientY;
                }
                
                console.log('Mobile: Touch start - currently zoomed:', isZoomed);
            });
            
            $element.on('touchmove.mobilezoom', (e) => {
                if (e.originalEvent.touches.length === 1) {
                    const touch = e.originalEvent.touches[0];
                    const deltaX = Math.abs(touch.clientX - startX);
                    const deltaY = Math.abs(touch.clientY - startY);
                    
                    if (deltaX > this.dragThreshold || deltaY > this.dragThreshold) {
                        touchMoved = true;
                        
                        if (isZoomed) {
                            console.log('Mobile: Touch panning zoomed image');
                        }
                    }
                }
            });
            
            $element.on('touchend.mobilezoom', (e) => {
                const touchDuration = Date.now() - touchStartTime;
                const wasTap = !touchMoved && touchDuration < 600 && e.originalEvent.changedTouches.length === 1;
                
                console.log('Mobile: Touch end - was tap:', wasTap, 'moved:', touchMoved, 'duration:', touchDuration);
                
                if (wasTap) {
                    // Prevent default touch behavior
                    e.preventDefault();
                    e.stopPropagation();
                    
                    console.log('Mobile: Converting tap to click at:', startX, startY);
                    
                    // Create a proper click event that jQuery Zoom will recognize
                    const clickEvent = new MouseEvent('click', {
                        view: window,
                        bubbles: true,
                        cancelable: true,
                        clientX: startX,
                        clientY: startY,
                        button: 0,
                        buttons: 1,
                        detail: 1
                    });
                    
                    // Add page coordinates
                    const rect = $element[0].getBoundingClientRect();
                    clickEvent.pageX = startX + window.pageXOffset;
                    clickEvent.pageY = startY + window.pageYOffset;
                    clickEvent.offsetX = startX - rect.left;
                    clickEvent.offsetY = startY - rect.top;
                    
                    // Dispatch the click event synchronously
                    console.log('Mobile: Dispatching click event to jQuery Zoom');
                    $element[0].dispatchEvent(clickEvent);
                    
                } else if (touchMoved && isZoomed) {
                    // User was panning - prevent any subsequent click events
                    console.log('Mobile: User was panning - preventing click events');
                    setTimeout(() => {
                        $element.one('click.preventafter', (e) => {
                            console.log('Mobile: Blocked click after touch pan');
                            e.stopImmediatePropagation();
                            e.preventDefault();
                            return false;
                        });
                    }, 10);
                }
                
                // Reset for next touch sequence
                touchMoved = false;
                touchStartTime = 0;
            });
            
            console.log('Mobile touch support added');
        }
        
        disableCarousel() {
            const $slider = $('.main-image-slider');
            if ($slider.length > 0 && $slider.hasClass('slick-initialized')) {
                $slider.slick('slickSetOption', 'draggable', false, true);
                $slider.slick('slickSetOption', 'swipe', false, true);
                $slider.slick('slickSetOption', 'touchMove', false, true);
                console.log('Carousel disabled during zoom');
            }
        }
        
        enableCarousel() {
            const $slider = $('.main-image-slider');
            if ($slider.length > 0 && $slider.hasClass('slick-initialized')) {
                setTimeout(() => {
                    $slider.slick('slickSetOption', 'draggable', true, true);
                    $slider.slick('slickSetOption', 'swipe', true, true);
                    $slider.slick('slickSetOption', 'touchMove', true, true);
                    console.log('Carousel re-enabled after zoom');
                }, 100);
            }
        }
        
        reinitialize() {
            console.log('Reinitializing jQuery Zoom...');
            setTimeout(() => {
                this.initializeZoom();
            }, 100);
        }
        
        preloadAdjacentImages() {
            // Preload next/previous images in carousel
            const $nextSlide = $('.main-image-slider .slick-current').next('.slide');
            const $prevSlide = $('.main-image-slider .slick-current').prev('.slide');
            
            if ($nextSlide.length > 0) {
                const nextLgImg = $nextSlide.find('img').attr('lgimg');
                if (nextLgImg) this.preloadHighResImage(nextLgImg);
            }
            
            if ($prevSlide.length > 0) {
                const prevLgImg = $prevSlide.find('img').attr('lgimg');
                if (prevLgImg) this.preloadHighResImage(prevLgImg);
            }
        }
        
        destroy() {
            $('.zoom-trigger').trigger('zoom.destroy');
            $('.zoom-trigger').off('.dragdetect .mobilezoom .preventafter');
            this.enableCarousel();
        }
    }

    // Product Carousel Handler (Simplified)
    class ProductCarousel {
        constructor() {
            this.initMainSlider();
            this.initThumbSlider();
            this.setupEventListeners();
        }
        
        initMainSlider() {
            if ($('.main-image-slider .slide').length <= 1) return;
            
            $('.main-image-slider').slick({
                slidesToShow: 1,
                slidesToScroll: 1,
                arrows: true,
                fade: false,
                asNavFor: '.thumbnail-slider',
                responsive: [
                    {
                        breakpoint: 768,
                        settings: {
                            arrows: false,
                            dots: false
                        }
                    }
                ]
            });
        }
        
        initThumbSlider() {
            if ($('.thumbnail-slider .thumb').length <= 1) return;
            
            $('.thumbnail-slider').slick({
                slidesToShow: 4,
                slidesToScroll: 1,
                asNavFor: '.main-image-slider',
                dots: false,
                arrows: false,
                centerMode: false,
                focusOnSelect: true,
                responsive: [
                    {
                        breakpoint: 768,
                        settings: {
                            slidesToShow: 3
                        }
                    },
                    {
                        breakpoint: 480,
                        settings: {
                            slidesToShow: 2
                        }
                    }
                ]
            });
        }
        
        setupEventListeners() {
            // Reinitialize zoom after slide change
            $('.main-image-slider').on('afterChange', (event, slick, currentSlide) => {
                console.log('Slide changed to:', currentSlide);
                if (window.productZoom) {
                    window.productZoom.reinitialize();
                }
            });
        }
    }

    // Product Variations Handler (Simplified)
    class ProductVariations {
        constructor() {
            this.setupVariationButtons();
        }
        
        setupVariationButtons() {
            $('.variation-btn').on('click', (e) => {
                const variation = $(e.target).data('variation');
                console.log('Variation selected:', variation);
                
                // Update button states
                $('.variation-btn').removeClass('active');
                $(e.target).addClass('active');
                
                // Update images
                this.updateImages(variation);
            });
        }
        
        updateImages(variation) {
            const variationData = this.getVariationData(variation);
            
            // Update main slider
            $('.main-image-slider .slide').each((index, slide) => {
                if (variationData.images[index]) {
                    const $img = $(slide).find('img');
                    $img.attr('src', variationData.images[index].main);
                    $img.attr('lgimg', variationData.images[index].large);
                }
            });
            
            // Update thumbnails
            $('.thumbnail-slider .thumb').each((index, thumb) => {
                if (variationData.images[index]) {
                    const $img = $(thumb).find('img');
                    $img.attr('src', variationData.images[index].thumb);
                }
            });
            
            // Reinitialize zoom
            if (window.productZoom) {
                setTimeout(() => {
                    window.productZoom.reinitialize();
                }, 200);
            }
        }
        
        getVariationData(variation) {
            const variations = {
                red: {
                    images: [
                        {
                            main: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=150&fit=crop',
                            large: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=300&fit=crop',
                            thumb: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=100&h=50&fit=crop'
                        },
                        {
                            main: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=300&h=150&fit=crop',
                            large: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600&h=300&fit=crop',
                            thumb: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=100&h=50&fit=crop'
                        }
                    ]
                },
                green: {
                    images: [
                        {
                            main: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=300&h=150&fit=crop',
                            large: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&h=300&fit=crop',
                            thumb: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=100&h=50&fit=crop'
                        },
                        {
                            main: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=300&h=150&fit=crop',
                            large: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&h=300&fit=crop',
                            thumb: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=100&h=50&fit=crop'
                        }
                    ]
                },
                blue: {
                    images: [
                        {
                            main: 'https://images.unsplash.com/photo-1574180045827-681f8a1a9622?w=300&h=150&fit=crop',
                            large: 'https://images.unsplash.com/photo-1574180045827-681f8a1a9622?w=600&h=300&fit=crop',
                            thumb: 'https://images.unsplash.com/photo-1574180045827-681f8a1a9622?w=100&h=50&fit=crop'
                        },
                        {
                            main: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=300&h=150&fit=crop',
                            large: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600&h=300&fit=crop',
                            thumb: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=100&h=50&fit=crop'
                        }
                    ]
                }
            };
            
            return variations[variation] || variations.red;
        }
    }

    // Initialize everything
    function initializeApp() {
        console.log('Initializing app with jQuery Zoom...');
        
        // Initialize in the right order
        const productCarousel = new ProductCarousel();
        window.productZoom = new ProductImageZoom(); // Make globally accessible
        const productVariations = new ProductVariations();
        
        console.log('App initialized successfully with jQuery Zoom!');
    }

    // Start the app
    initializeApp();
});
