/*
	Landed by HTML5 UP
	html5up.net | @ajlkn
	Free for personal and commercial use under the CCA 3.0 license (html5up.net/license)
*/



(function($) {

	let isLoading = false;

	// === Initialize everything once the DOM is ready ===
    document.addEventListener('DOMContentLoaded', function () {
        updateActiveTabFromPath(window.location.pathname);
        initTheme();
    });

	// === Delegated Event Listener ===
	document.addEventListener('click', function (e) {
		const link = e.target.closest('a');
		if (!link) return;

		const href = link.getAttribute('href') || '';

		// === 1. Handle Portfolio Category Links (Hash links) ===
		if (href.startsWith('#')) {
			const targetId = href.substring(1); // remove #
			const targetSection = document.getElementById(targetId);

			if (targetSection) {
				e.preventDefault();

				// Smooth scroll to the section
				targetSection.scrollIntoView({
					behavior: 'smooth',
					block: 'start'
				});

				// Optional: Add active class to the clicked button
				document.querySelectorAll('#portfolio-categories .button').forEach(btn => {
					btn.classList.remove('primary', 'active');
				});
				link.classList.add('primary', 'active');

				// Optional: Update URL without reloading (nice for UX)
				history.pushState(null, '', href);
			}
			return;
		}

		// === 2. Handle dynamic AJAX links (.dynamic-link or .logo-link) ===
		const isDynamicLink = link.classList.contains('dynamic-link') || 
							link.classList.contains('logo-link');

		if (isDynamicLink) {
			const url = link.dataset.url || href;

			if (url && url !== '#' && url !== '') {
				e.preventDefault();
				e.stopImmediatePropagation();
				console.log('AJAX navigation to:', url);
				loadContent(url);
			}
		}
	}, true);

    function loadContent(url) {
        if (isLoading) return;
        isLoading = true;

        // Show loading indicator
        const mainContent = document.getElementById('main-content');
        if (mainContent) mainContent.style.opacity = '0.6';

        fetch(url, {
            method: 'GET',
            headers: {
                'X-Requested-With': 'XMLHttpRequest'
            }
        })
        .then(response => {
            if (!response.ok) throw new Error('Failed request');
            return response.json();
        })
        .then(data => {
            if (!data || !data.html) return;

            document.getElementById('main-content').innerHTML = data.html;

            if (data.title) {
                document.title = data.title;
            }
            document.body.className = data.body_class || '';

            history.pushState(null, '', url);

            reinitializeAllComponents();
            updateActiveTabFromPath(window.location.pathname);
            initTheme();
            window.scrollTo(0, 0);

            // Restore opacity
            if (mainContent) mainContent.style.opacity = '1';
            isLoading = false;
        })
        .catch(err => {
            console.error(err);
            isLoading = false;
            if (mainContent) mainContent.style.opacity = '1';
            // Optional: fallback to full navigation
            // window.location.href = url;
        });
    }

    // === Popstate (Back/Forward browser buttons) ===
    window.addEventListener('popstate', function () {
        fetch(location.pathname, {
            headers: {
                'X-Requested-With': 'XMLHttpRequest'
            }
        })
        .then(res => res.json())
        .then(data => {
            if (data && data.html) {
                document.getElementById('main-content').innerHTML = data.html;
                if (data.title) document.title = data.title;
                reinitializeAllComponents();
                updateActiveTabFromPath(window.location.pathname);
                initTheme();
            }
        })
        .catch(err => console.error(err));
    });

    function reinitializeAllComponents() {
        // Re-run scrolly
        $('.scrolly').scrolly({
            speed: 2000
        });

        // Re-run dropdown
        $('#nav > ul').dropotron({
            alignment: 'right',
            hideDelay: 350
        });
    }

    function updateActiveTabFromPath(path) {
        // Remove active from all
        document.querySelectorAll('#nav ul li').forEach(li => {
            li.classList.remove('active');
        });

        // Add active to current
        document.querySelectorAll('.dynamic-link').forEach(link => {
            try {
                const linkPath = new URL(link.dataset.url, window.location.origin).pathname;
                if (linkPath === path) {
                    const li = link.closest('li');
                    if (li) li.classList.add('active');
                }
            } catch (e) {
                // Skip invalid URLs
            }
        });
    }

	function initTheme() {

		var $window = $(window),
			$body = $('body');

		// Breakpoints (safe to re-run)
		breakpoints({
			xlarge: ['1281px', '1680px'],
			large: ['981px', '1280px'],
			medium: ['737px', '980px'],
			small: ['481px', '736px'],
			xsmall: [null, '480px']
		});

		// Remove preload (no need for window.load anymore)
		setTimeout(function () {
			$body.removeClass('is-preload');
		}, 100);

		// Touch mode (only add once)
		if (browser.mobile)
			$body.addClass('is-touch');

		// Scrolly (safe)
		$('.scrolly').scrolly({
			speed: 2000
		});

		// Dropdown (safe)
		$('#nav > ul').dropotron({
			alignment: 'right',
			hideDelay: 350
		});

		// ✅ Nav (PREVENT DUPLICATES)
		if ($('#navPanel').length === 0) {

			$('<div id="titleBar">' +
				'<a href="#navPanel" class="toggle"></a>' +
				'<span class="title">' + $('#logo').html() + '</span>' +
				'</div>')
				.appendTo($body);

			$('<div id="navPanel">' +
				'<nav>' +
				$('#nav').navList() +
				'</nav>' +
				'</div>')
				.appendTo($body)
				.panel({
					delay: 500,
					hideOnClick: true,
					hideOnSwipe: true,
					resetScroll: true,
					resetForms: true,
					side: 'left',
					target: $body,
					visibleClass: 'navPanel-visible'
				});
		}

		// ✅ PARALLAX (clean previous listeners)
		$window.off('scroll._parallax');

		if (browser.name == 'ie' || browser.mobile) {

			$.fn._parallax = function () {
				return $(this);
			};

		} else {

			$.fn._parallax = function () {

				$(this).each(function () {

					var $this = $(this);

					$this.css('background-position', 'center 0px');

					$window.on('scroll._parallax', function () {
						var pos = parseInt($window.scrollTop()) - parseInt($this.position().top);
						$this.css('background-position', 'center ' + (pos * -0.15) + 'px');
					});

				});

				return $(this);
			};

			$window.on('resize', function () {
				$window.trigger('scroll');
			});
		}

		// ✅ SPOTLIGHTS (FIXED)
		$('.spotlight').each(function () {

			var $this = $(this),
				mode = 'middle',
				top = 0,
				bottom = 0;

			// Remove previous scrollex
			$this.unscrollex();

			// Apply background image again
			const img = $this.find('.image.main > img');
			if (img.length) {
				$this.css('background-image', 'url("' + img.attr('src') + '")');
			}

			// Mode detection
			if ($this.hasClass('top')) {
				mode = 'top';
				top = '-20%';
			} else if ($this.hasClass('bottom')) {
				mode = 'bottom-only';
				bottom = '20%';
			}

			// Reset state
			$this.removeClass('inactive');

			// Reapply scrollex
			$this.scrollex({
				mode: mode,
				top: top,
				bottom: bottom,
				initialize: function () { $this.addClass('inactive'); },
				terminate: function () { $this.removeClass('inactive'); },
				enter: function () { $this.removeClass('inactive'); }
			});

		})._parallax();

		// ✅ WRAPPERS (FIXED)
		$('.wrapper').each(function () {

			var $this = $(this);

			$this.unscrollex();

			$this.removeClass('inactive');

			$this.scrollex({
				top: 250,
				bottom: 0,
				initialize: function () { $this.addClass('inactive'); },
				terminate: function () { $this.removeClass('inactive'); },
				enter: function () { $this.removeClass('inactive'); }
			});

		});

		// ✅ BANNER
		$('#banner')._parallax();

		// Trigger scroll update
		$window.trigger('scroll');
	}

})(jQuery);