import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-diary-list',
  standalone: false,
  styleUrl: './diary-list.scss',
  templateUrl: './diary-list.html',
})
export class DiaryList implements OnInit, OnChanges {

  
  @Input() diaries: any[] = [];
  @Input() loading: boolean = false;
  
  @Output() refresh = new EventEmitter<void>();
  @Output() viewDiary = new EventEmitter<any>();
  @Output() editDiary = new EventEmitter<any>();
  @Output() deleteDiary = new EventEmitter<any>();

  ngOnInit(): void {
    // Initialization logic can be added here if needed
    console.log('DiaryList component initialized with diaries:', this.diaries);
  }

 ngOnChanges(changes: SimpleChanges): void {
  if (changes['diaries']) {
    console.log(
      'Child received updated diaries:',
      this.diaries
    );
  }
}

   onView(diary: any): void {
    this.viewDiary.emit(diary);
  }

  onEdit(diary: any): void {
    this.editDiary.emit(diary);
  }

  onDelete(diary: any): void {
    this.deleteDiary.emit(diary);
  }
}
