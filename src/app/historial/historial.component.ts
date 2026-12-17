import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PaymentService } from '../services/payment.service';
interface Order { date:string; total:number; totalPrice?:string; items:{name:string; quantity:number; price:number}[]; }
@Component({selector:'app-historial',standalone:false,templateUrl:'./historial.component.html',styleUrl:'./historial.component.css'})
export class HistorialComponent implements OnInit {
  orders:Order[] = [];
  fadeClass='fade-in';
  loading=true;
  failed=false;
  constructor(private payment:PaymentService,private router:Router) {}
  async ngOnInit() {
    try { this.orders=(await this.payment.request<Order[]>('/get-orders')).map(o=>({...o,date: normalizeDate(o.date),total:Number(o.total ?? o.totalPrice ?? 0)})).sort((a,b)=>b.date.localeCompare(a.date)); }
    catch {this.failed=true;} finally {this.loading=false;}
  }
  goToHome() {this.fadeClass='fade-out';setTimeout(()=>this.router.navigate(['/']),1000);}
}

function normalizeDate(value: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})[ ,]+(\d{2}):(\d{2})/.exec(value);
  return match ? new Date(+match[3],+match[2]-1,+match[1],+match[4],+match[5]).toISOString() : value;
}
