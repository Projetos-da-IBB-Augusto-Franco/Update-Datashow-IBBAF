import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Apresentacao } from './apresentacao-musicas';

describe('Apresentacao', () => {
  let component: Apresentacao;
  let fixture: ComponentFixture<Apresentacao>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Apresentacao]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Apresentacao);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
