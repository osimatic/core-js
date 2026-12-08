import { Locale } from '../location/Locale.js';
import { DateTime } from './DateTime.js';
import { SqlDate } from './SqlDate.js';
import { toEl } from '../utils/util.js';

/**
 * Calendar displaying several months side by side, with weeks starting on Monday.
 * The CSS is in MonthCalendar.css and must be imported by the application.
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date
 */
export class MonthCalendar {

	/**
	 * Displays the requested months in the container, replacing its content.
	 * Dates passed to the callbacks are at midnight UTC, like the dates returned by SqlDate.parse.
	 * @param {HTMLElement|jQuery} container
	 * @param {string} startSqlDate date in Y-m-d format of the first displayed month
	 * @param {number} nbMonths number of displayed months
	 * @param {{getDayClass?: function(Date): string, getDayTitle?: function(Date): string, legend?: {swatchClass: string, label: string}[]}} options CSS class and tooltip per day, and optional legend items displayed below the months
	 * @param {string} locale language of the month and day labels
	 */
	static render(container, startSqlDate, nbMonths, options = {}, locale = Locale.getDefault()) {
		container = toEl(container);
		const startDate = SqlDate.parse(startSqlDate);
		const months = [];
		for (let i = 0; i < nbMonths; i++) {
			// Month index counted from the start month, carrying over to the following years
			const monthIndex = DateTime.getMonth(startDate) - 1 + i;
			months.push(MonthCalendar.getMonthElement(DateTime.getFirstDayOfMonthAndYear(DateTime.getYear(startDate) + Math.floor(monthIndex / 12), (monthIndex % 12) + 1), options, locale));
		}
		const monthsContainer = MonthCalendar.createElement('div', 'month_calendar_content');
		monthsContainer.replaceChildren(...months);
		const elements = [monthsContainer];
		if (Array.isArray(options.legend)) {
			elements.push(MonthCalendar.getLegendElement(options.legend));
		}
		container.replaceChildren(...elements);
	}

	/**
	 * Returns the HTML element of one month.
	 * @param {Date} monthDate any date within the month
	 * @param {Object} options
	 * @param {string} locale
	 * @returns {HTMLElement}
	 */
	static getMonthElement(monthDate, options, locale) {
		const todayKey = DateTime.getSqlDate(new Date());
		const days = DateTime.getDaysOfMonth(monthDate);

		const monthElement = MonthCalendar.createElement('div', 'month_calendar');
		monthElement.appendChild(MonthCalendar.createElement('div', 'month_calendar_title', DateTime.getMonthName(monthDate, locale)+' '+DateTime.getYear(monthDate)));

		// Weekday labels, starting from Monday
		const firstDayOfWeek = DateTime.getFirstDayOfWeek(monthDate);
		const weekDaysElement = MonthCalendar.createElement('div', 'month_calendar_weekdays');
		for (let i = 0; i < 7; i++) {
			weekDaysElement.appendChild(MonthCalendar.createElement('div', 'month_calendar_weekday', DateTime.getDayName(DateTime.addDays(new Date(firstDayOfWeek), i), locale, true)));
		}
		monthElement.appendChild(weekDaysElement);

		const daysElement = MonthCalendar.createElement('div', 'month_calendar_days');

		// Empty cells before the first day, Monday being column 0
		const offset = (DateTime.getDayOfWeek(days[0]) + 6) % 7;
		for (let i = 0; i < offset; i++) {
			daysElement.appendChild(MonthCalendar.createElement('div', 'month_calendar_day month_calendar_day_empty'));
		}

		days.forEach(date => {
			const classes = ['month_calendar_day'];
			if (DateTime.getDayOfWeek(date) === 0 || DateTime.getDayOfWeek(date) === 6) {
				classes.push('month_calendar_day_weekend');
			}
			if (DateTime.getSqlDate(date) === todayKey) {
				classes.push('month_calendar_day_today');
			}
			if (typeof options.getDayClass === 'function') {
				const dayClass = options.getDayClass(date);
				if (dayClass) {
					classes.push(dayClass);
				}
			}

			const cell = MonthCalendar.createElement('div', classes.join(' '), DateTime.getDay(date));
			const title = typeof options.getDayTitle === 'function' ? options.getDayTitle(date) : '';
			if (title) {
				cell.title = title;
			}
			daysElement.appendChild(cell);
		});

		monthElement.appendChild(daysElement);
		return monthElement;
	}

	/**
	 * Creates an HTML element with an optional CSS class and text content.
	 * @param {string} tagName
	 * @param {string|null} className
	 * @param {string|number|null} text
	 * @returns {HTMLElement}
	 */
	static createElement(tagName, className = null, text = null) {
		const element = document.createElement(tagName);
		if (className) {
			element.className = className;
		}
		if (text !== null) {
			element.textContent = String(text);
		}
		return element;
	}

	/**
	 * Returns the legend of the calendar colors.
	 * @param {{swatchClass: string, label: string}[]} items CSS class of the color swatch and label of each entry
	 * @returns {HTMLElement}
	 */
	static getLegendElement(items) {
		const legend = MonthCalendar.createElement('div', 'month_calendar_legend');
		items.forEach(({swatchClass, label}) => {
			const item = MonthCalendar.createElement('span', 'month_calendar_legend_item');
			item.appendChild(MonthCalendar.createElement('span', 'month_calendar_legend_swatch '+swatchClass));
			item.appendChild(document.createTextNode(' '+label));
			legend.appendChild(item);
		});
		return legend;
	}
}
