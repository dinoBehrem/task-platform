import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface DataTableColumn<T = Record<string, unknown>> {
  key: keyof T | string;
  header?: string;
  label?: string;
  className?: string;
  sortable?: boolean;
}

export interface DataTableSort {
  key: string;
  direction: 'asc' | 'desc';
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  templateUrl: './data-table.component.html',
  styleUrl: './data-table.component.scss'
})
export class DataTableComponent<T = Record<string, unknown>> {
  @Input() columns: DataTableColumn<T>[] = [];
  @Input() rows: T[] = [];
  @Input() loading = false;
  @Input() emptyMessage = 'No data found.';
  @Input() trackByProperty: keyof T | string = 'id';

  @Output() readonly rowClick = new EventEmitter<T>();
  @Output() readonly sortChange = new EventEmitter<DataTableSort>();

  @Input() activeSort: DataTableSort | null = null;

  @Input()
  set data(value: T[]) {
    this.rows = value ?? [];
  }

  getColumnLabel(column: DataTableColumn<T>): string {
    return column.label ?? column.header ?? String(column.key);
  }

  getCellValue(row: T, key: keyof T | string): unknown {
    if (row === null || typeof row !== 'object') {
      return row;
    }

    return (row as Record<string, unknown>)[String(key)];
  }

  getTrackKey(row: T, index: number): unknown {
    const value = this.getCellValue(row, this.trackByProperty);
    return value ?? index;
  }

  onRowClick(row: T): void {
    this.rowClick.emit(row);
  }

  sortBy(column: DataTableColumn<T>): void {
    if (!column.sortable) {
      return;
    }

    const key = String(column.key);
    const direction =
      this.activeSort?.key === key && this.activeSort.direction === 'asc'
        ? 'desc'
        : 'asc';

    this.activeSort = { key, direction };
    this.sortChange.emit(this.activeSort);
  }

  getSortLabel(column: DataTableColumn<T>): string | null {
    if (!column.sortable) {
      return null;
    }

    if (this.activeSort?.key !== String(column.key)) {
      return 'none';
    }

    return this.activeSort.direction === 'asc' ? 'ascending' : 'descending';
  }
}
