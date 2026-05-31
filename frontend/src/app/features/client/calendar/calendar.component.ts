import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions, EventInput } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import esLocale from '@fullcalendar/core/locales/es';
import { AppointmentService } from '../../../../app/core/services/appointment.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule, FullCalendarModule],
  template: `
    <div class="container mx-auto px-4 py-8">
      <h1 class="text-3xl font-bold text-gold mb-6">Calendario de disponibilidad</h1>
      <div class="bg-dark-gray p-4 rounded-xl shadow-2xl">
        <full-calendar [options]="calendarOptions"></full-calendar>
      </div>
      <div class="mt-4 flex justify-center gap-6 text-sm">
        <div class="flex items-center gap-2"><div class="w-4 h-4 bg-green-500 rounded"></div><span>Disponible</span></div>
        <div class="flex items-center gap-2"><div class="w-4 h-4 bg-red-500 rounded"></div><span>Ocupado</span></div>
        <div class="flex items-center gap-2"><div class="w-4 h-4 bg-gray-500 rounded"></div><span>No disponible</span></div>
      </div>
    </div>
  `
})
export class CalendarComponent implements OnInit {
  calendarOptions: CalendarOptions = {
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    initialView: 'timeGridWeek',
    locale: esLocale,
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'timeGridDay,timeGridWeek,dayGridMonth'
    },
    slotMinTime: '08:00:00',
    slotMaxTime: '21:00:00',
    businessHours: true,
    events: [],
    dateClick: this.handleDateClick.bind(this),
    eventClick: this.handleEventClick.bind(this),
    height: 'auto',
    eventBackgroundColor: '#10b981',
    eventBorderColor: '#10b981'
  };

  constructor(
    private aptService: AppointmentService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadEvents();
  }

  async loadEvents() {
    // Obtener todos los eventos del mes actual y próximo
    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 2);
    
    // Por simplicidad, cargamos disponibilidad y citas para un rango de fechas
    // Idealmente llamaríamos a un endpoint que devuelva ocupados, pero usaremos dos peticiones.
    const events: EventInput[] = [];
    
    // 1. Obtener horarios laborales (disponibilidad base) de la tabla schedules
    // Aquí necesitamos un endpoint que devuelva los rangos horarios por día.
    // Como aún no tenemos, simulamos con datos estáticos. Para producción, crea el endpoint.
    // Mientras, usaremos la lógica de slots disponibles para cada día que el usuario navegue.
    
    // Mejor: cada vez que cambie la vista, recargar eventos según el rango visible.
    this.calendarOptions.datesSet = (info) => {
      this.fetchEventsForRange(info.start, info.end);
    };
  }

  async fetchEventsForRange(start: Date, end: Date) {
    const events: EventInput[] = [];
    const currentDate = new Date(start);
    while (currentDate <= end) {
      const dateStr = currentDate.toISOString().split('T')[0];
      // Obtener slots disponibles
      const availableSlots = await this.aptService.getAvailableSlots(dateStr).toPromise() || [];
      // Obtener citas ocupadas (necesitamos otro endpoint: /api/appointments/occupied?date=...)
      // Por ahora, como no tenemos el endpoint de ocupados, solo mostraremos disponibles.
      // Para mostrar ocupados, tendrías que crear en backend: GET /api/appointments/occupied?date=...
      // Mientras, te doy el código listo para cuando lo tengas.
      
      // Aquí simulamos ocupados si quieres probar (puedes quitar luego)
      const occupiedMock = [
        { start: '10:00', end: '11:00' },
        { start: '15:00', end: '16:00' }
      ];
      
      // Agregar disponibles
      availableSlots.forEach((slot: any) => {
        events.push({
          title: 'Disponible',
          start: `${dateStr}T${slot.start}`,
          end: `${dateStr}T${slot.end}`,
          color: '#10b981',
          textColor: 'white',
          extendedProps: { available: true }
        });
      });
      
      // Agregar ocupados (mock, pero cuando tengas endpoint real, reemplaza)
      occupiedMock.forEach((occ: any) => {
        events.push({
          title: 'Ocupado',
          start: `${dateStr}T${occ.start}`,
          end: `${dateStr}T${occ.end}`,
          color: '#ef4444',
          textColor: 'white',
          extendedProps: { available: false }
        });
      });
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
    this.calendarOptions.events = events;
  }

  handleDateClick(arg: any) {
    const selectedDate = arg.dateStr;
    this.router.navigate(['/booking'], { queryParams: { date: selectedDate } });
  }

  handleEventClick(arg: any) {
    if (arg.event.extendedProps.available === true) {
      // Si es disponible, permitir reservar
      this.router.navigate(['/booking'], { queryParams: { date: arg.event.startStr.split('T')[0], time: arg.event.startStr.split('T')[1] } });
    } else {
      alert('Este horario no está disponible');
    }
  }
}