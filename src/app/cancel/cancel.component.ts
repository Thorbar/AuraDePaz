import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-cancel',
  standalone: false,
  templateUrl: './cancel.component.html',
  styleUrl: './cancel.component.css'
})
export class CancelComponent {

  constructor(   private router: Router,  ) {}

  ngOnInit(): void {

    
    alert('pago abortado');
    this.router.navigate(['/']);
  }
}
