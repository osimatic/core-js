/**
 * @jest-environment jsdom
 */
import { jest } from '@jest/globals';
import { DataTableManager } from '../../table/DataTableManager.js';

// ─── helpers ────────────────────────────────────────────────────────────────

// Builds a minimal jQuery-like container whose find() returns a jQuery-like selection
function createDivMock() {
	const selection = { on: jest.fn(() => selection) };
	const div = { find: jest.fn(() => selection) };
	return { div, selection };
}

// ─── DataTableManager ────────────────────────────────────────────────────────

describe('DataTableManager', () => {
	let originalJQuery;
	let tablesMock;
	let adjustMock;

	beforeEach(() => {
		originalJQuery = global.$;
		adjustMock = jest.fn();
		tablesMock = jest.fn(() => ({ columns: { adjust: adjustMock } }));
		global.$ = { fn: { dataTable: { tables: tablesMock } } };
	});

	afterEach(() => {
		global.$ = originalJQuery;
		jest.clearAllMocks();
	});

	describe('adjustColumnsOnTabShown', () => {
		test('should search Bootstrap tab links inside the container', () => {
			const { div } = createDivMock();

			DataTableManager.adjustColumnsOnTabShown(div);

			expect(div.find).toHaveBeenCalledWith('a[data-bs-toggle="tab"]');
		});

		test('should bind the shown.bs.tab event on the tab links', () => {
			const { div, selection } = createDivMock();

			DataTableManager.adjustColumnsOnTabShown(div);

			expect(selection.on).toHaveBeenCalledTimes(1);
			expect(selection.on).toHaveBeenCalledWith('shown.bs.tab', expect.any(Function));
		});

		test('should adjust the columns of visible DataTables when a tab is shown', () => {
			const { div, selection } = createDivMock();

			DataTableManager.adjustColumnsOnTabShown(div);
			const handler = selection.on.mock.calls[0][1];
			handler();

			expect(tablesMock).toHaveBeenCalledWith({visible: true, api: true});
			expect(adjustMock).toHaveBeenCalledTimes(1);
		});

		test('should adjust columns each time the event is triggered', () => {
			const { div, selection } = createDivMock();

			DataTableManager.adjustColumnsOnTabShown(div);
			const handler = selection.on.mock.calls[0][1];
			handler();
			handler();

			expect(adjustMock).toHaveBeenCalledTimes(2);
		});

		test('should not adjust columns before the event is triggered', () => {
			const { div } = createDivMock();

			DataTableManager.adjustColumnsOnTabShown(div);

			expect(tablesMock).not.toHaveBeenCalled();
			expect(adjustMock).not.toHaveBeenCalled();
		});

		test('should do nothing harmful when there is no tab link in the container', () => {
			const selection = { on: jest.fn(() => selection) };
			const div = { find: jest.fn(() => selection) };

			expect(() => DataTableManager.adjustColumnsOnTabShown(div)).not.toThrow();
			expect(selection.on).toHaveBeenCalledWith('shown.bs.tab', expect.any(Function));
		});

		test('should throw when the container is missing', () => {
			expect(() => DataTableManager.adjustColumnsOnTabShown(null)).toThrow();
		});
	});
});
