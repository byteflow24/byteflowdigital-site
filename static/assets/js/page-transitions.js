(function($) {
    // Cache DOM elements
    const $body = $('body');
    const $main = $('#page-wrapper');
    const $header = $('#header');
    const $nav = $('#nav');
    
    // Add transition class to body
    $body.addClass('page-transition-enabled');
    
    // Function to check if a link should be handled by AJAX
    function shouldHandleLink(href) {
        // Don't handle if:
        // - It's an external link
        // - It's a mailto: link
        // - It's a tel: link
        // - It's a hash link
        // - It's a target="_blank" link
        // - It's a form submission
        // - It's the current page
        if (!href || 
            href.startsWith('http') || 
            href.startsWith('mailto:') || 
            href.startsWith('tel:') || 
            href.startsWith('#') || 
            href === window.location.pathname ||
            href.includes('?') || // Skip URLs with query parameters
            $(this).attr('target') === '_blank' ||
            $(this).closest('form').length > 0) {
            return false;
        }
        return true;
    }
    
    // Handle all navigation links
    $(document).on('click', 'a', function(e) {
        const href = $(this).attr('href');
        
        // Check if we should handle this link
        if (!shouldHandleLink.call(this, href)) {
            return true; // Let the default behavior handle it
        }
        
        e.preventDefault();
        console.log('Starting transition to:', href);
        
        // Start transition
        $body.addClass('page-transitioning');
        
        // Load the new page content
        $.ajax({
            url: href,
            headers: {
                'X-Requested-With': 'XMLHttpRequest'
            },
            success: function(data) {
                console.log('Page loaded successfully');
                
                // Extract the main content and title
                let $newContent;
                if (href === '/' || href === window.location.origin + '/') {
                    // For index page, get the banner and sections
                    $newContent = $(data).find('#banner, section');
                } else {
                    // For other pages, get the main content
                    $newContent = $(data).find('#main');
                }
                const $newTitle = $(data).filter('title').text();
                
                if ($newContent.length === 0) {
                    console.error('Could not find content in response');
                    window.location.href = href;
                    return;
                }
                
                // Update page title
                document.title = $newTitle;
                
                // Update URL without reload
                history.pushState({}, $newTitle, href);
                
                // Fade out current content
                if (href === '/' || href === window.location.origin + '/') {
                    $('#banner, section').fadeOut(300, function() {
                        // Update content
                        $('#banner, section').remove();
                        $newContent.insertAfter('#header');
                        
                        // Reinitialize scripts
                        initializePageScripts();
                        
                        // Scroll to top
                        window.scrollTo(0, 0);
                        
                        // Fade in new content
                        $('#banner, section').fadeIn(300, function() {
                            $body.removeClass('page-transitioning');
                            console.log('Transition complete');
                        });
                    });
                } else {
                    $('#main').fadeOut(300, function() {
                        // Update content
                        $('#main').html($newContent.html());
                        
                        // Reinitialize scripts
                        initializePageScripts();
                        
                        // Scroll to top
                        window.scrollTo(0, 0);
                        
                        // Fade in new content
                        $('#main').fadeIn(300, function() {
                            $body.removeClass('page-transitioning');
                            console.log('Transition complete');
                        });
                    });
                }
            },
            error: function(xhr, status, error) {
                console.error('AJAX error:', status, error);
                // If AJAX fails, fall back to normal navigation
                window.location.href = href;
            }
        });
    });
    
    // Handle browser back/forward buttons
    window.addEventListener('popstate', function(e) {
        console.log('Popstate event triggered');
        
        // Reload the current page content
        $.ajax({
            url: window.location.pathname,
            success: function(data) {
                const $newContent = $(data).find('#page-wrapper');
                const $newTitle = $(data).filter('title').text();
                
                if ($newContent.length === 0) {
                    console.error('Could not find #page-wrapper in response');
                    window.location.reload();
                    return;
                }
                
                // Update page title
                document.title = $newTitle;
                
                // Update content
                $main.html($newContent.html());
                
                // Reinitialize scripts
                initializePageScripts();
                
                // Scroll to top
                window.scrollTo(0, 0);
                
                console.log('History navigation complete');
            },
            error: function() {
                window.location.reload();
            }
        });
    });
    
    // Function to reinitialize page-specific scripts
    function initializePageScripts() {
        console.log('Reinitializing page scripts');
        
        // Remove is-preload class
        $body.removeClass('is-preload');
        
        // Reinitialize scrolly
        if (typeof $.fn.scrolly === 'function') {
            $('.scrolly').scrolly({
                speed: 2000
            });
        }
        
        // Reinitialize dropotron
        if (typeof $.fn.dropotron === 'function') {
            $('#nav > ul').dropotron({
                alignment: 'right',
                hideDelay: 350
            });
        }
        
        // Reinitialize spotlights
        if (typeof $.fn._parallax === 'function') {
            $('.spotlight')._parallax();
        }
        
        // Reinitialize wrappers
        if (typeof $.fn.scrollex === 'function') {
            $('.wrapper').each(function() {
                $(this).scrollex({
                    top: 250,
                    bottom: 0,
                    initialize: function(t) { $(this).addClass('inactive'); },
                    terminate: function(t) { $(this).removeClass('inactive'); },
                    enter: function(t) { $(this).removeClass('inactive'); }
                });
            });
        }
        
        // Reinitialize any other scripts that need to run on page load
        $(window).trigger('load');
    }
    
})(jQuery); 