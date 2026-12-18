import {
  ArrowRight,
  BarChart3,
  Building2,
  GitBranch,
  ListChecks,
  Route,
  Search,
  type LucideIcon,
} from 'lucide-react'
import { FadeIn, StaggerContainer, StaggerItem } from '../shared/FadeIn'
import { SectionHeader } from '../shared/Section'
import { useCms } from '../../hooks/useCms'

const iconMap: Record<string, LucideIcon> = {
  'list-checks': ListChecks,
  'git-branch': GitBranch,
  building: Building2,
  route: Route,
  'bar-chart': BarChart3,
  search: Search,
}

export function FeaturedResources() {
  const { content } = useCms()
  const counselling = content.counselling
  const publishedServices = counselling.services.filter((s) => s.status === 'published')

  return (
    <section id="featured-resources" className="section-pad bg-page section-mesh">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <FadeIn>
          <SectionHeader
            eyebrow="Knowledge Hub"
            title={counselling.servicesTitle}
            description={counselling.servicesSubtitle}
          />
        </FadeIn>

        <StaggerContainer className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {publishedServices.map((resource) => {
            const Icon = iconMap[resource.icon] ?? ListChecks
            return (
              <StaggerItem key={resource.id}>
                <a
                  href={resource.linkHref}
                  className="card-premium group flex h-full flex-col overflow-hidden p-6 transition-transform hover:-translate-y-1"
                >
                  {resource.image && (
                    <img
                      src={resource.image}
                      alt={resource.title}
                      className="mb-4 h-36 w-full rounded-xl object-cover"
                    />
                  )}
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/8 text-primary transition-colors group-hover:bg-secondary/15 group-hover:text-secondary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-primary">{resource.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{resource.description}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-secondary">
                    {resource.linkLabel || 'Explore'}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </a>
              </StaggerItem>
            )
          })}
        </StaggerContainer>
      </div>
    </section>
  )
}
