import { ChangeDetectionStrategy, Component } from '@angular/core';

const ROW_A = ['Python', 'LangChain', 'LangGraph', 'RAG', 'Hugging Face', 'PyTorch', 'TensorFlow', 'BERT', 'Transformers', 'ChromaDB', 'FAISS', 'Pinecone'];
const ROW_B = ['OpenCV', 'FaceNet', 'Scikit-learn', 'XGBoost', 'FastAPI', 'Angular', 'TypeScript', 'Docker', 'AWS', 'GCP Vertex AI', 'Power BI', 'MySQL'];

/** Two infinitely scrolling rows of technologies (pause on hover). */
@Component({
  selector: 'app-tech-marquee',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-label="Technologies Om works with" class="relative overflow-hidden border-y border-white/[0.06] bg-navy-950/40 py-6">
      <div class="marquee-mask space-y-3">
        @for (row of rows; track $index; let odd = $odd) {
          <div class="marquee group flex w-max gap-3" [class.marquee-reverse]="odd">
            @for (copy of [0, 1]; track copy) {
              <ul class="flex shrink-0 gap-3" [attr.aria-hidden]="copy === 1 ? 'true' : null">
                @for (t of row; track t) {
                  <li class="rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-sm font-medium whitespace-nowrap text-slate-300 transition hover:border-accent/50 hover:bg-accent/10 hover:text-accent-soft">{{ t }}</li>
                }
              </ul>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class TechMarquee {
  protected readonly rows = [ROW_A, ROW_B];
}
