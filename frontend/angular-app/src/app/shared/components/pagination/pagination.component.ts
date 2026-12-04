import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss'
})
export class PaginationComponent {
  @Input() page = 1;
  @Input() pageSize = 10;
  @Input() pageSizeOptions = [10, 25, 50];
  @Input() totalItems = 0;

  @Input()
  set total(value: number) {
    this.totalItems = value;
  }

  @Input()
  set currentPage(value: number) {
    this.page = value;
  }

  @Output() readonly pageChange = new EventEmitter<number>();
  @Output() readonly pageSizeChange = new EventEmitter<number>();

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalItems / this.pageSize));
  }

  get firstItem(): number {
    return this.totalItems === 0 ? 0 : (this.page - 1) * this.pageSize + 1;
  }

  get lastItem(): number {
    if (this.totalItems === 0) {
      return 0;
    }

    return Math.min(this.page * this.pageSize, this.totalItems);
  }

  get visiblePages(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.page - 2);
    const end = Math.min(this.totalPages, start + 4);
    const adjustedStart = Math.max(1, end - 4);

    for (let pageNumber = adjustedStart; pageNumber <= end; pageNumber++) {
      pages.push(pageNumber);
    }

    return pages;
  }

  goToPage(pageNumber: number): void {
    const nextPage = Math.max(1, Math.min(pageNumber, this.totalPages));
    if (nextPage !== this.page) {
      this.page = nextPage;
      this.pageChange.emit(nextPage);
    }
  }

  previousPage(): void {
    this.goToPage(this.page - 1);
  }

  nextPage(): void {
    this.goToPage(this.page + 1);
  }

  changePageSize(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const nextPageSize = Number(select.value);
    if (nextPageSize > 0) {
      this.pageSize = nextPageSize;
      this.page = 1;
      this.pageSizeChange.emit(nextPageSize);
    }
  }
}
