/**
 * @jest-environment jsdom
 */
import { jest } from '@jest/globals';
import { Slider } from '../../widgets/Slider.js';

// ─── helpers ────────────────────────────────────────────────────────────────

/**
 * Builds a slider in the document. jsdom does not do any layout, so the slide width and the container scroll position are simulated.
 */
function setupSlider({ nbSlides = 3, slideWidth = 100, withPrevious = true, withNext = true } = {}) {
	const slides = Array.from({ length: nbSlides }, (_, i) => `<li class="slide">Slide ${i + 1}</li>`).join('');

	document.body.innerHTML = `
		<div id="parent">
			<section class="slider-wrapper">
				${withPrevious ? '<button class="slide-arrow slide-arrow-prev"></button>' : ''}
				${withNext ? '<button class="slide-arrow slide-arrow-next"></button>' : ''}
				<ul class="slides-container">${slides}</ul>
			</section>
		</div>`;

	const wrapper = document.querySelector('.slider-wrapper');
	const container = wrapper.querySelector('.slides-container');

	let currentSlideWidth = slideWidth;
	container.querySelectorAll('.slide').forEach(slide => {
		Object.defineProperty(slide, 'clientWidth', { get: () => currentSlideWidth, configurable: true });
	});

	let scrollLeft = 0;
	Object.defineProperty(container, 'scrollLeft', {
		get: () => scrollLeft,
		set: value => { scrollLeft = value; },
		configurable: true,
	});

	return {
		wrapper,
		container,
		previous: wrapper.querySelector('.slide-arrow-prev'),
		next: wrapper.querySelector('.slide-arrow-next'),
		setSlideWidth: width => { currentSlideWidth = width; },
	};
}

function toJquery(element) {
	return { jquery: '3.7.1', 0: element, length: 1 };
}

describe('Slider', () => {
	// ========================================
	// Initialization Tests
	// ========================================

	describe('initAll', () => {
		test('should initialize every slider of the container', () => {
			document.body.innerHTML = '';
			const first = setupSlider({ slideWidth: 100 });
			const firstContainer = first.container;
			const second = document.createElement('div');
			second.innerHTML = document.querySelector('#parent').innerHTML;
			document.body.appendChild(second);
			const secondContainer = second.querySelector('.slides-container');
			let secondScrollLeft = 0;
			Object.defineProperty(secondContainer, 'scrollLeft', { get: () => secondScrollLeft, set: value => { secondScrollLeft = value; }, configurable: true });
			secondContainer.querySelectorAll('.slide').forEach(slide => {
				Object.defineProperty(slide, 'clientWidth', { get: () => 50, configurable: true });
			});

			Slider.initAll(document.body);
			first.next.click();
			second.querySelector('.slide-arrow-next').click();

			expect(firstContainer.scrollLeft).toBe(100);
			expect(secondScrollLeft).toBe(50);
		});

		test('should accept a jQuery object as container', () => {
			const { next, container } = setupSlider({ slideWidth: 80 });

			Slider.initAll(toJquery(document.body));
			next.click();

			expect(container.scrollLeft).toBe(80);
		});

		test('should do nothing without container', () => {
			expect(() => Slider.initAll(null)).not.toThrow();
			expect(() => Slider.initAll(undefined)).not.toThrow();
		});

		test('should do nothing when the container has no slider', () => {
			document.body.innerHTML = '<div id="empty"><p>No slider here</p></div>';

			expect(() => Slider.initAll(document.querySelector('#empty'))).not.toThrow();
		});
	});

	describe('init', () => {
		test('should scroll forward by one slide width on next click', () => {
			const { wrapper, next, container } = setupSlider({ slideWidth: 120 });

			Slider.init(wrapper);
			next.click();
			next.click();

			expect(container.scrollLeft).toBe(240);
		});

		test('should scroll backward by one slide width on previous click', () => {
			const { wrapper, previous, container } = setupSlider({ slideWidth: 120 });
			container.scrollLeft = 360;

			Slider.init(wrapper);
			previous.click();

			expect(container.scrollLeft).toBe(240);
		});

		test('should read the slide width at click time', () => {
			const { wrapper, next, container, setSlideWidth } = setupSlider({ slideWidth: 100 });

			Slider.init(wrapper);
			setSlideWidth(250);
			next.click();

			expect(container.scrollLeft).toBe(250);
		});

		test('should replace the previous handlers when initialized again', () => {
			const { wrapper, next, previous, container } = setupSlider({ slideWidth: 100 });

			Slider.init(wrapper);
			Slider.init(wrapper);
			Slider.init(wrapper);
			next.click();
			expect(container.scrollLeft).toBe(100);

			previous.click();
			expect(container.scrollLeft).toBe(0);
		});

		test('should accept a jQuery object as slider', () => {
			const { wrapper, next, container } = setupSlider({ slideWidth: 90 });

			Slider.init(toJquery(wrapper));
			next.click();

			expect(container.scrollLeft).toBe(90);
		});

		test('should stop the default action and the propagation of the click', () => {
			const { wrapper, next } = setupSlider();
			const parentListener = jest.fn();
			document.querySelector('#parent').addEventListener('click', parentListener);

			Slider.init(wrapper);
			const event = new MouseEvent('click', { bubbles: true, cancelable: true });
			next.dispatchEvent(event);

			expect(event.defaultPrevented).toBe(true);
			expect(parentListener).not.toHaveBeenCalled();
		});

		test('should not bind the arrows when the slider has no slide', () => {
			const { wrapper, next, container } = setupSlider({ nbSlides: 0 });

			Slider.init(wrapper);
			const event = new MouseEvent('click', { bubbles: true, cancelable: true });
			next.dispatchEvent(event);

			expect(container.scrollLeft).toBe(0);
			expect(event.defaultPrevented).toBe(false);
		});

		test('should do nothing when the slider has no slides container', () => {
			document.body.innerHTML = '<section class="slider-wrapper"><button class="slide-arrow slide-arrow-next"></button></section>';

			expect(() => Slider.init(document.querySelector('.slider-wrapper'))).not.toThrow();
		});

		test('should work when an arrow is missing', () => {
			const { wrapper, next, container } = setupSlider({ slideWidth: 100, withPrevious: false });

			expect(() => Slider.init(wrapper)).not.toThrow();
			next.click();

			expect(container.scrollLeft).toBe(100);
		});

		test('should do nothing without slider', () => {
			expect(() => Slider.init(null)).not.toThrow();
			expect(() => Slider.init(undefined)).not.toThrow();
		});

		test('should not scroll when the slides have been removed after initialization', () => {
			const { wrapper, next, container } = setupSlider({ slideWidth: 100 });

			Slider.init(wrapper);
			container.innerHTML = '';

			expect(() => next.click()).not.toThrow();
			expect(container.scrollLeft).toBe(0);
		});
	});
});
