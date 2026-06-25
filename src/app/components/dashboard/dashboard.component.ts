import { DatePipe } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { StatistiqueService } from 'src/app/services/statistique.service';
import { ChartConfiguration } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { parseISO, startOfWeek, addDays, format, isSameDay, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';
declare var $: any;

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  listProduit!: any[];
  listProduitByDate!: any[];
  listProduitBy2Date!: any[];
  nbrPdt: number = 0;
  nbrPdtByDate: number = 0;
  nbrPdtBy2Date: number = 0;
  isDate: boolean = false;
  is2Date: boolean = false;
  date: any;

  commandesDuJour: number = 0;
  commandesDuJourInvalide: number = 0;

  /* Start Diagramme des ventes */
  startDate: string = '';
  endDate: string = '';

  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;
  public chartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Total TTC',
        fill: true,
        borderColor: '#007bff',
        backgroundColor: 'rgba(0,123,255,0.2)',
        tension: 0.4,
        pointRadius: 4
      }
    ]
  };

  public chartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top'
      }
    },
    scales: {
      x: {
        ticks: {
          maxRotation: 45,
          minRotation: 0
        }
      },
      y: {
        beginAtZero: true
      }
    }
  };
  /* End Diagramme des ventes */

  constructor(public statistiqueService: StatistiqueService, private datePipe: DatePipe,) { }

  ngOnInit() {
    this.getChartData();
    this.getMostSeller();
  }

  getChartData() {
    this.statistiqueService.getVentesParJour().subscribe(data => {
      const today = new Date();
      const weekStart = startOfWeek(today, { weekStartsOn: 1 }); // Lundi

      const labels: string[] = [];
      const values: number[] = [];

      // Construire les 7 jours de la semaine
      for (let i = 0; i < 7; i++) {
        const currentDate = addDays(weekStart, i);
        const dateStr = format(currentDate, 'dd-MM-yyyy');
        labels.push(dateStr);

        // Chercher la vente correspondante
        const entry = data.find(item => isSameDay(parseISO(item.date), currentDate));
        values.push(entry ? entry.total : 0);
      }

      this.chartData = {
        labels: labels,
        datasets: [
          {
            data: values,
            label: 'Total TTC (Semaine en cours)',
            fill: true,
            borderColor: '#007bff',
            backgroundColor: 'rgba(0,123,255,0.2)',
            tension: 0.4,
            pointRadius: 4
          }
        ]
      };

      setTimeout(() => {
        this.chart?.update();
      }, 0);
    });
  }

  getChartDataDates() {
    if (!this.startDate || !this.endDate) return;

    this.statistiqueService.getVentesParJourFexible(this.startDate, this.endDate).subscribe(data => {
      const labels: string[] = [];
      const values: number[] = [];

      const startStr = format(parseISO(this.startDate), 'EEEE dd MMMM yyyy', { locale: fr });
      const endStr = format(parseISO(this.endDate), 'EEEE dd MMMM yyyy', { locale: fr });
      const label = `Total TTC du ${startStr} au ${endStr}`;

      const start = parseISO(this.startDate);
      const end = parseISO(this.endDate);
      const nbDays = differenceInDays(end, start);

      for (let i = 0; i <= nbDays; i++) {
        const currentDate = addDays(start, i);
        const dateStr = format(currentDate, 'dd-MM-yyyy');
        // Ajoute la valeur
        const vente = data.find(item => isSameDay(parseISO(item.date), currentDate));
        values.push(vente ? vente.total : 0);

        // Ajoute le label uniquement si :
        // - l'intervalle est petit (<= 7 jours), ou
        // - c'est le premier ou dernier jour
        if (nbDays <= 7 || i === 0 || i === nbDays) {
          labels.push(dateStr);
        } else {
          labels.push(''); // label vide pour éviter surcharge visuelle
        }
      }

      this.chartData = {
        labels: labels,
        datasets: [
          {
            data: values,
            label: label,
            fill: true,
            borderColor: '#007bff',
            backgroundColor: 'rgba(0,123,255,0.2)',
            tension: 0.4,
            pointRadius: 4
          }
        ]
      };

      setTimeout(() => {
        this.chart?.update();
      }, 0);
    });
  }

  onDateChange() {
    this.getChartDataDates(); // Met à jour dès qu'une date change
  }

  getInfo() {
    this.statistiqueService.getInfo().subscribe(res => {
      let response: any = res;
      this.commandesDuJour = response.commandesDuJour.length;
      this.commandesDuJourInvalide = response.commandesDuJourInvalide.length;
    })
  }

  getMostSeller() {
    this.statistiqueService.getMostSeller().subscribe(res => {
      let response: any = res;
      this.listProduit = response;
      this.nbrPdt = this.listProduit.length;
      let qtyOut = 0; let qty = 0;

      for (var i = 0; i < this.nbrPdt; i++) {
        if (this.listProduit[i].sum_qty) {
          qtyOut = this.listProduit[i].sum_qty;
          qty = this.listProduit[i].qty;
          this.listProduit[i].perCent = Math.round((qtyOut * 100) / (qty + qtyOut));
        } else {
          qtyOut = this.listProduit[i].sum_qty;
          qty = this.listProduit[i].qty;
          this.listProduit[i].perCent = Math.round((qtyOut * 100) / (qty + qtyOut));
        }
      }
    })
  }

  onChangeDate(ctrl: any) {
    if (ctrl.value) {
      this.isDate = true;
      let date = this.datePipe.transform(ctrl.value, 'yyyy-MM-dd');
      this.statistiqueService.getMostSellerByDate(date).subscribe(res => {
        let response: any = res;
        this.listProduitByDate = response;
        this.nbrPdtByDate = this.listProduitByDate.length;
        let qtyOut = 0; let qty = 0;

        for (var i = 0; i < this.nbrPdtByDate; i++) {
          if (this.listProduitByDate[i].sum_qty) {
            qtyOut = this.listProduitByDate[i].sum_qty;
            qty = this.listProduitByDate[i].qty;
            this.listProduitByDate[i].perCent = Math.round((qtyOut * 100) / (qty + qtyOut));
          } else {
            qtyOut = this.listProduitByDate[i].sum_qty;
            qty = this.listProduitByDate[i].qty;
            this.listProduitByDate[i].perCent = Math.round((qtyOut * 100) / (qty + qtyOut));
          }
        }
      });
    } else {
      this.isDate = false;
    }
  }

  onChange2DatesFirst(ctrl: any) {
    if (ctrl.value) {
      let date = this.datePipe.transform(ctrl.value, 'yyyy-MM-dd');
      this.date = date;
    }
  }

  onChange2DatesSecond(ctrl: any) {
    if (ctrl.value) {
      this.is2Date = true;
      let date = this.datePipe.transform(ctrl.value, 'yyyy-MM-dd');
      this.statistiqueService.getMostSellerBy2Date(this.date, date).subscribe(res => {
        let response: any = res;
        this.listProduitBy2Date = response;
        this.nbrPdtBy2Date = this.listProduitBy2Date.length;
        let qtyOut = 0; let qty = 0;

        for (var i = 0; i < this.nbrPdtBy2Date; i++) {
          if (this.listProduitBy2Date[i].sum_qty) {
            qtyOut = this.listProduitBy2Date[i].sum_qty;
            qty = this.listProduitBy2Date[i].qty;
            this.listProduitBy2Date[i].perCent = Math.round((qtyOut * 100) / (qty + qtyOut));
          } else {
            qtyOut = this.listProduitBy2Date[i].sum_qty;
            qty = this.listProduitBy2Date[i].qty;
            this.listProduitBy2Date[i].perCent = Math.round((qtyOut * 100) / (qty + qtyOut));
          }
        }
      });
    } else {
      this.is2Date = false;
    }
  }
}
