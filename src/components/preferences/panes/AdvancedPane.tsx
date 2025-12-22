import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SettingsField, SettingsSection } from '../shared/SettingsComponents'
import { useCLIProxyPreferences } from '@/hooks/use-cli-proxy-preferences'

export function AdvancedPane() {
  const { t } = useTranslation()
  
  // Example local state - NOT persisted
  const [exampleAdvancedToggle, setExampleAdvancedToggle] = useState(false)
  const [exampleDropdown, setExampleDropdown] = useState('option1')

  // CLI Proxy preferences - persisted to disk
  const { preferences: cliProxyPrefs, isSaving, savePreferences } = useCLIProxyPreferences()
  const [cliProxyUrl, setCLIProxyUrl] = useState(cliProxyPrefs.url)
  const [cliProxyKey, setCLIProxyKey] = useState(cliProxyPrefs.key)

  // Sync local state with loaded preferences
  useEffect(() => {
    setCLIProxyUrl(cliProxyPrefs.url)
    setCLIProxyKey(cliProxyPrefs.key)
  }, [cliProxyPrefs.url, cliProxyPrefs.key])

  const handleCLIProxyEnabledChange = async (enabled: boolean) => {
    console.log('[AdvancedPane] CLI Proxy enabled change:', enabled)
    const success = await savePreferences({ enabled })
    console.log('[AdvancedPane] Save result:', success)
  }

  const handleCLIProxyUrlBlur = async () => {
    if (cliProxyUrl !== cliProxyPrefs.url) {
      await savePreferences({ url: cliProxyUrl })
    }
  }

  const handleCLIProxyKeyBlur = async () => {
    if (cliProxyKey !== cliProxyPrefs.key) {
      await savePreferences({ key: cliProxyKey })
    }
  }

  return (
    <div className="space-y-6">
      <SettingsSection title={t('preferences.advanced.title')}>
        <SettingsField
          label={t('preferences.advanced.toggle')}
          description={t('preferences.advanced.toggleDescription')}
        >
          <div className="flex items-center space-x-2">
            <Switch
              id="example-advanced-toggle"
              checked={exampleAdvancedToggle}
              onCheckedChange={setExampleAdvancedToggle}
            />
            <Label htmlFor="example-advanced-toggle" className="text-sm">
              {exampleAdvancedToggle
                ? t('common.enabled')
                : t('common.disabled')}
            </Label>
          </div>
        </SettingsField>

        <SettingsField
          label={t('preferences.advanced.dropdown')}
          description={t('preferences.advanced.dropdownDescription')}
        >
          <Select value={exampleDropdown} onValueChange={setExampleDropdown}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="option1">
                {t('preferences.advanced.option1')}
              </SelectItem>
              <SelectItem value="option2">
                {t('preferences.advanced.option2')}
              </SelectItem>
              <SelectItem value="option3">
                {t('preferences.advanced.option3')}
              </SelectItem>
            </SelectContent>
          </Select>
        </SettingsField>
      </SettingsSection>

      <SettingsSection title="CLI Proxy API">
        <SettingsField
          label="Enable CLI Proxy API"
          description="Enable integration with CLI Proxy API for token usage monitoring"
        >
          <div className="flex items-center space-x-2">
            <Switch
              id="cli-proxy-enabled"
              checked={cliProxyPrefs.enabled}
              onCheckedChange={handleCLIProxyEnabledChange}
              disabled={isSaving}
            />
            <Label htmlFor="cli-proxy-enabled" className="text-sm">
              {cliProxyPrefs.enabled ? t('common.enabled') : t('common.disabled')}
            </Label>
          </div>
        </SettingsField>

        <SettingsField
          label="Endpoint URL"
          description="CLI Proxy API endpoint URL (e.g., http://localhost:8317)"
        >
          <Input
            type="url"
            placeholder="http://localhost:8317"
            value={cliProxyUrl}
            onChange={(e) => setCLIProxyUrl(e.target.value)}
            onBlur={handleCLIProxyUrlBlur}
            disabled={!cliProxyPrefs.enabled || isSaving}
            className="max-w-md"
          />
        </SettingsField>

        <SettingsField
          label="Management Key"
          description="API key for management endpoints authentication"
        >
          <Input
            type="password"
            placeholder="Enter your management key"
            value={cliProxyKey}
            onChange={(e) => setCLIProxyKey(e.target.value)}
            onBlur={handleCLIProxyKeyBlur}
            disabled={!cliProxyPrefs.enabled || isSaving}
            className="max-w-md"
          />
        </SettingsField>
      </SettingsSection>
    </div>
  )
}
