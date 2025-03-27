import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-alert',
  templateUrl: './alert.component.html',
  styleUrls: ['./alert.component.css'],
  standalone: false,
})
export class AlertComponent implements OnInit {
  @Input() type: 'success' | 'error' | 'info' | 'warning' | 'soli' | 'confirm' =
    'warning';
  @Input() message: string = '';
  @Output() onConfirm = new EventEmitter<void>();
  @Output() onCancel = new EventEmitter<void>();
  @Output() alertClosed = new EventEmitter<void>();

  showAlert: boolean = false; // Controla la visibilidad de la alerta
  isConfirm: boolean = false; // Controla si la alerta es de confirmación
  confirmMessage: string = ''; // Mensaje de confirmación para eliminar

  constructor() {}

  ngOnInit(): void {
    this.showAlert = false;
  }

  // Método para mostrar la alerta
  showAlerts(
    message: string,
    type: 'success' | 'error' | 'info' | 'warning' | 'soli' | 'confirm'
  ) {
    this.message = message;
    this.type = type;
    this.showAlert = true;
    this.isConfirm = this.type === 'confirm';
  }

  // Método específico para mostrar el mensaje de confirmación de eliminación
  showConfirmDelete(message: string) {
    this.confirmMessage = message;
    this.showAlert = true;
    this.isConfirm = true;
  }

  confirm() {
    this.onConfirm.emit();
    this.showAlert = false;
  }

  cancel() {
    this.onCancel.emit();
    this.alertClosed.emit(); // Emitir evento cuando la alerta se cierra

    this.showAlert = false;
  }
}
