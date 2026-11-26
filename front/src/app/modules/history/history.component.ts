import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { TransactionInterface } from '../transfers/interfaces/transaction.interface';
import { TransfersService } from '../transfers/transfers.service';
import { getTransferReasonLabel } from '../../shared/helpers/transfer-reason.helper';
import { ActivatedRoute } from '@angular/router';
import { BackArrowComponent } from '../../shared/components/back-arrow/back-arrow.component';
import { PlayersService } from '../player/player.service';

@Component({
  selector: 'sb-transaction-history',
  standalone: true,
  imports: [DatePipe, BackArrowComponent],
  templateUrl: './history.component.html',
})
export class HistoryComponent implements OnInit, AfterViewInit, OnDestroy {
  protected roomId!: number;

  @ViewChild('scrollTrigger')
  private scrollTrigger!: ElementRef<HTMLElement>;

  protected transactions: TransactionInterface[] = [];

  protected loading = false;
  protected hasMore = true;

  private page = 1;
  private readonly limit = 10;

  private observer?: IntersectionObserver;

  constructor(
    private readonly transfersService: TransfersService,
    private readonly route: ActivatedRoute,
    protected readonly playerService: PlayersService,
  ) {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));
  }

  ngOnInit(): void {
    this.loadTransactions();
  }

  ngAfterViewInit(): void {
    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          this.loadTransactions();
        }
      },
      {
        root: null,
        rootMargin: '100px',
        threshold: 0,
      },
    );

    this.observer.observe(this.scrollTrigger.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  protected getReasonLabel(
    description: TransactionInterface['description'],
  ): string {
    return getTransferReasonLabel(description);
  }

  private loadTransactions(): void {
    if (this.loading || !this.hasMore) return;

    this.loading = true;

    this.transfersService.getPlayerHistory(this.limit, this.page).subscribe({
      next: (response) => {
        const newTransactions = response.data;

        this.transactions = [...this.transactions, ...newTransactions];

        this.hasMore = newTransactions.length === this.limit;

        this.page++;
        this.loading = false;
      },
      error: (error) => {
        console.error('Erro ao buscar histórico:', error);
        this.loading = false;
      },
    });
  }
}
