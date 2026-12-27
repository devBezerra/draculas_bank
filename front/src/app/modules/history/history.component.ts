import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { Chart, registerables } from 'chart.js';
import { DatePipe } from '@angular/common';
import { TransactionInterface } from '../transfers/interfaces/transaction.interface';
import { TransfersService } from '../transfers/transfers.service';
import { getTransferReasonLabel } from '../../shared/helpers/transfer-reason.helper';
import { ActivatedRoute } from '@angular/router';
import { BackArrowComponent } from '../../shared/components/back-arrow/back-arrow.component';
import { PlayersService } from '../player/player.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
Chart.register(...registerables);

@Component({
  selector: 'sb-transaction-history',
  standalone: true,
  imports: [DatePipe, BackArrowComponent],
  templateUrl: './history.component.html',
})
export class HistoryComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('balanceChart')
  balanceChart!: ElementRef<HTMLCanvasElement>;

  private chart?: Chart;

  protected roomId!: number;

  @ViewChild('scrollTrigger')
  private scrollTrigger!: ElementRef<HTMLElement>;

  protected transactions: TransactionInterface[] = [];

  protected loading = false;
  protected hasMore = true;

  private page = 1;
  private readonly limit = 10;

  private observer?: IntersectionObserver;
  private destroyRef = inject(DestroyRef);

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
    this.updateBalanceChart();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.chart?.destroy();
  }

  protected getReasonLabel(
    description: TransactionInterface['description'],
  ): string {
    return getTransferReasonLabel(description);
  }

  private loadTransactions(): void {
    if (this.loading || !this.hasMore) return;

    this.loading = true;

    this.transfersService
      .getPlayerHistory(this.limit, this.page)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const newTransactions = response.data;

          this.transactions = [...this.transactions, ...newTransactions];

          this.hasMore = newTransactions.length === this.limit;

          this.page++;
          this.loading = false;

          this.updateBalanceChart();
        },
        error: (error) => {
          console.error('Erro ao buscar histórico:', error);
          this.loading = false;
        },
      });
  }

  private updateBalanceChart(): void {
    if (!this.balanceChart) return;

    const player = this.playerService.player();

    if (!player) return;

    const completedTransactions = this.transactions
      .filter(
        (transaction) =>
          transaction.status === 'COMPLETED' &&
          transaction.completedAt !== null &&
          (transaction.sender?.id === player.id ||
            transaction.receiver?.id === player.id),
      )
      .sort(
        (a, b) =>
          new Date(b.completedAt!).getTime() -
          new Date(a.completedAt!).getTime(),
      );

    let balance = player.cash;

    const points = [
      {
        date: new Date(),
        balance,
      },
    ];

    for (const transaction of completedTransactions) {
      const isReceiver = transaction.receiver?.id === player.id;

      balance += isReceiver ? -transaction.amount : transaction.amount;

      points.push({
        date: new Date(transaction.completedAt!),
        balance,
      });
    }

    points.reverse();

    const labels = points.map(({ date }) =>
      date.toLocaleString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    );

    const balances = points.map(({ balance }) => balance);

    this.createOrUpdateChart(labels, balances);
  }

  private createOrUpdateChart(labels: string[], balances: number[]): void {
    if (this.chart) {
      this.chart.data.labels = labels;
      this.chart.data.datasets[0].data = balances;
      this.chart.update();
      return;
    }

    this.chart = new Chart(this.balanceChart.nativeElement, {
      type: 'line',

      data: {
        labels,
        datasets: [
          {
            label: 'Saldo',
            data: balances,
            borderColor: '#ff79c6',
            backgroundColor: 'rgba(255, 121, 198, 0.12)',
            borderWidth: 3,
            pointRadius: 3,
            pointHoverRadius: 6,
            pointBackgroundColor: '#ff79c6',
            fill: true,
            tension: 0.3,
          },
        ],
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
          legend: {
            display: false,
          },

          tooltip: {
            callbacks: {
              label: (context) => {
                return `Saldo: ${Number(context.raw).toLocaleString('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                  maximumFractionDigits: 0,
                })}`;
              },
            },
          },
        },

        scales: {
          x: {
            grid: {
              display: false,
            },
            ticks: {
              maxTicksLimit: 5,
              color: '#999',
            },
          },

          y: {
            ticks: {
              color: '#999',
              callback: (value) => {
                return `R$ ${Number(value).toLocaleString('pt-BR')}`;
              },
            },
          },
        },
      },
    });
  }
}
