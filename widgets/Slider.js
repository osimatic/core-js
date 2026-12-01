import { toEl } from '../utils/util.js';

/**
 * Horizontal slider that scrolls a list of slides one slide at a time with previous / next arrows.
 *
 * Expected markup:
 * <section class="slider-wrapper">
 *     <button class="slide-arrow slide-arrow-prev"></button>
 *     <button class="slide-arrow slide-arrow-next"></button>
 *     <ul class="slides-container"><li class="slide"></li></ul>
 * </section>
 *
 * The slides container must be horizontally scrollable (for example with a CSS overflow-x and scroll-snap).
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollLeft Element.scrollLeft
 */
export class Slider {

	// ========================================
	// Constants
	// ========================================

	static WRAPPER_SELECTOR = '.slider-wrapper';
	static SLIDES_CONTAINER_SELECTOR = '.slides-container';
	static SLIDE_SELECTOR = '.slide';
	static PREVIOUS_ARROW_SELECTOR = '.slide-arrow-prev';
	static NEXT_ARROW_SELECTOR = '.slide-arrow-next';

	// ========================================
	// Properties
	// ========================================

	/** Click handler currently bound to each arrow, so that a new initialization replaces it instead of stacking handlers */
	static #arrowHandlers = new WeakMap();

	// ========================================
	// Initialization
	// ========================================

	/**
	 * Initializes every slider found in a container.
	 *
	 * @param {Element|jQuery} container The element containing the sliders
	 */
	static initAll(container) {
		container = toEl(container);
		if (!container) {
			return;
		}

		container.querySelectorAll(Slider.WRAPPER_SELECTOR).forEach(sliderWrapper => Slider.init(sliderWrapper));
	}

	/**
	 * Initializes one slider: the previous / next arrows scroll the slides container by the width of one slide.
	 * Calling it again on the same slider replaces the previous handlers.
	 * Does nothing if the slider has no slide.
	 *
	 * @param {Element|jQuery} sliderWrapper The slider element (the one holding the arrows and the slides container)
	 */
	static init(sliderWrapper) {
		sliderWrapper = toEl(sliderWrapper);
		if (!sliderWrapper) {
			return;
		}

		const slidesContainer = sliderWrapper.querySelector(Slider.SLIDES_CONTAINER_SELECTOR);
		if (!slidesContainer || !slidesContainer.querySelector(Slider.SLIDE_SELECTOR)) {
			return;
		}

		// The slide width is read on each click, so that it stays correct after a resize or if the slider was hidden when initialized
		const scrollBySlide = direction => {
			const slide = slidesContainer.querySelector(Slider.SLIDE_SELECTOR);
			if (slide) {
				slidesContainer.scrollLeft += direction * slide.clientWidth;
			}
		};

		Slider.#bindArrow(sliderWrapper.querySelector(Slider.PREVIOUS_ARROW_SELECTOR), () => scrollBySlide(-1));
		Slider.#bindArrow(sliderWrapper.querySelector(Slider.NEXT_ARROW_SELECTOR), () => scrollBySlide(1));
	}

	// ========================================
	// Helper Methods
	// ========================================

	/**
	 * Binds a click handler on an arrow, replacing the one bound by a previous initialization.
	 * The click default action and propagation are stopped.
	 *
	 * @param {Element|null} arrow The arrow element, ignored if null
	 * @param {Function} onClick The function to call on click
	 */
	static #bindArrow(arrow, onClick) {
		if (!arrow) {
			return;
		}

		const previousHandler = Slider.#arrowHandlers.get(arrow);
		if (previousHandler) {
			arrow.removeEventListener('click', previousHandler);
		}

		const handler = event => {
			event.preventDefault();
			event.stopPropagation();
			onClick();
		};
		arrow.addEventListener('click', handler);
		Slider.#arrowHandlers.set(arrow, handler);
	}
}
