import { TechnologyIconComponent } from './components/technology-icon/technology-icon.component';
import { TranslatePipe } from './i18n/translate.pipe';
import { LanguageSwitcherComponent } from './i18n/language-switcher.component';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HeaderComponent } from './components/header/header.component';
import { HeroComponent } from './components/hero/hero.component';
import { AboutComponent } from './components/about/about.component';
import { SkillsComponent } from './components/skills/skills.component';
import { ProjectsComponent } from './components/projects/projects.component';
import { HomelabIllustrationComponent } from './components/projects/homelab-illustration.component';
import { ExperienceComponent } from './components/experience/experience.component';
import { ContactComponent } from './components/contact/contact.component';
import { FooterComponent } from './components/footer/footer.component';
import { EducationComponent } from './components/education/education.component';
import { CapabilitiesComponent } from './components/capabilities/capabilities.component';
import { RevealDirective } from './directives/reveal.directive';
import { TypewriterDirective } from './directives/typewriter.directive';
@NgModule({
  declarations: [AppComponent,HeaderComponent,HeroComponent,AboutComponent,SkillsComponent,ProjectsComponent,HomelabIllustrationComponent,ExperienceComponent,ContactComponent,FooterComponent,EducationComponent,CapabilitiesComponent,RevealDirective,TypewriterDirective],
  imports: [TechnologyIconComponent,TranslatePipe,LanguageSwitcherComponent,BrowserModule,AppRoutingModule,BrowserAnimationsModule,FormsModule],
  providers: [], bootstrap: [AppComponent]
})
export class AppModule {}