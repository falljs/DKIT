import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CorbeilleService {

  private url = "https://www.dki-t.com/server/public/api/corbeille";

  private corbeilles = `${this.url}/corbeille`;
  private deleted = `${this.url}/delete`;
  private vider = `${this.url}/vider`;
  private restored = `${this.url}/restore`;

  constructor(private http: HttpClient) { }

  getAll(): Observable<any> {
    return this.http.get(`${this.corbeilles}`);
  }

  /* Service pour corbeille commande */

  deleteCommande(id: number): Observable<any> {
    return this.http.get(`${this.deleted}/commande/${id}`, { responseType: 'text' });
  }

  viderCommande(): Observable<any> {
    return this.http.get(`${this.vider}/commande`, { responseType: 'text' });
  }

  restoreCommande(id: number): Observable<any> {
    return this.http.get(`${this.restored}/commande/${id}`, { responseType: 'text' });
  }

  /* Service pour corbeille devis */

  deleteDevis(id: number): Observable<any> {
    return this.http.get(`${this.deleted}/devis/${id}`, { responseType: 'text' });
  }

  viderDevis(): Observable<any> {
    return this.http.get(`${this.vider}/devis`, { responseType: 'text' });
  }

  restoreDevis(id: number): Observable<any> {
    return this.http.get(`${this.restored}/devis/${id}`, { responseType: 'text' });
  }

  /* Service pour corbeille produit */

  deleteProduit(id: number): Observable<any> {
    return this.http.get(`${this.deleted}/produit/${id}`, { responseType: 'text' });
  }

  viderProduit(): Observable<any> {
    return this.http.get(`${this.vider}/produit`, { responseType: 'text' });
  }

  restoreProduit(id: number): Observable<any> {
    return this.http.get(`${this.restored}/produit/${id}`, { responseType: 'text' });
  }

  /* Service pour corbeille compte */

  deleteCompte(id: number): Observable<any> {
    return this.http.get(`${this.deleted}/compte/${id}`, { responseType: 'text' });
  }

  viderCompte(): Observable<any> {
    return this.http.get(`${this.vider}/compte`, { responseType: 'text' });
  }

  restoreCompte(id: number): Observable<any> {
    return this.http.get(`${this.restored}/compte/${id}`, { responseType: 'text' });
  }

}
