import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../../app/core/services/admin.service';
import ApexCharts from 'apexcharts';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container mx-auto px-4 py-8">
      <h1 class="text-3xl font-bold text-gold mb-6">Panel de Administración</h1>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-dark-gray p-4 rounded-xl">
          <div id="services-chart"></div>
        </div>
        <div class="bg-dark-gray p-4 rounded-xl">
          <div id="earnings-chart"></div>
        </div>
      </div>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.adminService.getStats().subscribe(stats => {
      // Gráfico de servicios más pedidos
      const serviceNames = stats.topServices.map((s: any) => s.services?.name || 'Desconocido');
      const serviceCounts = stats.topServices.map((s: any) => s.count);
      const servicesChartEl = document.querySelector<HTMLElement>('#services-chart');
      const earningsChartEl = document.querySelector<HTMLElement>('#earnings-chart');

      if (servicesChartEl) {
        new ApexCharts(servicesChartEl, {
          series: serviceCounts,
          chart: { type: 'pie', background: '#1c1c1c', foreColor: '#fff' },
          labels: serviceNames,
          colors: ['#d4af37', '#ad8a2c', '#f1c40f', '#e67e22', '#e74c3c']
        }).render();
      }

      if (earningsChartEl) {
        new ApexCharts(earningsChartEl, {
          series: [{ name: 'Ganancias', data: [stats.totalEarnings] }],
          chart: { type: 'bar', background: '#1c1c1c', foreColor: '#fff' },
          xaxis: { categories: ['Total'] },
          colors: ['#d4af37']
        }).render();
      }
    });
  }
}