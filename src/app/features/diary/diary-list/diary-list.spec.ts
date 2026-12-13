import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppModule } from '../../../app-module';
import { DiaryList } from './diary-list';

describe('DiaryList', () => {
  let component: DiaryList;
  let fixture: ComponentFixture<DiaryList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AppModule] }).compileComponents();
    fixture = TestBed.createComponent(DiaryList);
    component = fixture.componentInstance;
  });

  it('should create', () => expect(component).toBeTruthy());
});
