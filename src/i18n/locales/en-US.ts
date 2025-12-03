export default {
  // Application name
  app: {
    name: 'Pinly',
    description: 'Cute Pin Allocation Tool',
    tagline: 'Universal Pin Allocation Tool',
  },

  // Navigation menu
  nav: {
    esp32DevKit: 'ESP32 DevKit',
    esp32S3QFN: 'ESP32-S3 QFN',
    classic: 'Classic Allocator',
    viewer: 'Pin Viewer',
    conflict: 'Conflict Checker',
  },

  // Common buttons and actions
  common: {
    select: 'Select',
    save: 'Save',
    export: 'Export',
    clear: 'Clear',
    clearAll: 'Clear All',
    cancel: 'Cancel',
    confirm: 'Confirm',
    delete: 'Delete',
    edit: 'Edit',
    close: 'Close',
    search: 'Search',
    filter: 'Filter',
    reset: 'Reset',
    submit: 'Submit',
    loading: 'Loading...',
    noData: 'No Data',
    success: 'Success',
    error: 'Error',
    warning: 'Warning',
    info: 'Info',
    other: 'Other',
  },

  // Pin allocator
  allocator: {
    title: 'Interactive Pin Allocator',
    subtitle: 'Pin allocation with visual chip layout',
    esp32S3Title: 'ESP32-S3 QFN Pin Allocator',
    esp32S3Subtitle: 'ESP32-S3 QFN-56 package chip pin visual allocation tool',
    classicTitle: 'Pin Allocator',
    classicSubtitle: 'Select microcontroller type, then assign functions to pins',
    selectMCU: 'Select Microcontroller',
    saveProject: 'Save Project',
    exportProject: 'Export Project',
    allocatedPins: 'Allocated Pins',
    availablePins: 'Available Pins',
    conflictPins: 'Conflict Pins',
    criticalConflicts: 'Critical Conflicts',
    mediumConflicts: 'Medium Conflicts',
    chipLayout: 'Chip Layout',
    pinList: 'Pin List',
  },

  // Device types
  deviceType: {
    chip: 'Chip',
    board: 'Dev Board',
  },

  // Microcontroller types
  mcu: {
    esp32: 'ESP32',
    esp32chip: 'ESP32',
    esp32devkitc: 'ESP32-DevKitC',
    esp32s3: 'ESP32-S3',
    esp32s3chip: 'ESP32-S3',
    esp32s3devkitc: 'ESP32-S3 DevKitC',
    rp2040: 'RP2040',
    rp2040chip: 'RP2040',
    rp2040pico: 'Raspberry Pi Pico',
    pico2040: 'Pico 2040',
    stm32: 'STM32',
  },

  // Pin types
  pinType: {
    digital: 'Digital Pin',
    analog: 'Analog Pin',
    power: 'Power Pin',
    ground: 'Ground Pin',
    communication: 'Communication Pin',
    reserved: 'Reserved Pin',
  },

  // Pin functions
  pinFunction: {
    gpio: 'GPIO',
    adc: 'ADC',
    dac: 'DAC',
    pwm: 'PWM',
    uart: 'UART',
    spi: 'SPI',
    i2c: 'I2C',
    can: 'CAN',
    usb: 'USB',
    clock: 'Clock',
    reset: 'Reset',
    boot: 'Boot',
    vcc: 'VCC',
    gnd: 'GND',
    touch: 'Touch',
  },

  // Pin table
  pinTable: {
    pin: 'Pin',
    allocation: 'Allocation',
    ioType: 'IO Type',
    notes: 'Notes',
    conflicts: 'Conflicts',
    strappingPin: 'Strapping Pin',
    pullType: 'Pull Type',
    driveType: 'Drive Type',
    yes: 'Yes',
    no: 'No',
    allocated: 'Allocated',
    unallocated: 'Unallocated',
    none: 'None',
    internalPullup: 'Internal Pull-up',
    internalPulldown: 'Internal Pull-down',
    externalPullup: 'External Pull-up',
    externalPulldown: 'External Pull-down',
    pushPull: 'Push-Pull',
    openDrain: 'Open-Drain',
    other: 'Other',
  },

  // Conflict information
  conflict: {
    title: 'Conflict Checker',
    noConflicts: 'No conflicts found',
    pinConflict: 'Pin Conflict',
    functionConflict: 'Function Conflict',
    voltageConflict: 'Voltage Conflict',
    currentConflict: 'Current Conflict',
    electricalConflict: 'Electrical Conflict',
    severity: {
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      critical: 'Critical',
    },
  },

  // Design rules
  rules: {
    strappingPinWarning: '⚠️ Warning: {{pin}} is a Strapping Pin ({{function}}), please ensure correct pull-up/pull-down configuration',
    strappingPinCritical: '⚠️ Critical Warning: {{pin}} is a Strapping Pin ({{function}}), {{restriction}}',
    gpio0BootMode: 'External pull-down will prevent entering BOOT mode, affecting Flash programming!',
    gpio0Suggestion: 'GPIO0 must use external pull-up or internal pull-up, cannot use external pull-down. If external pull-down is needed, please select another GPIO pin.',
    i2cOpenDrain: '⚠️ I2C pin {{pin}} must be configured as Open-Drain mode',
    i2cSuggestion: 'I2C bus protocol requires Open-Drain mode, please modify pin configuration',
    qspiWarning: '⚠️ Warning: {{pin}} is a QSPI pin, usually used for Flash/PSRAM, not recommended for other purposes',
    qspiSuggestion: 'QSPI pins are used to connect external Flash and PSRAM. Unless you are sure these functions are not needed, it is not recommended to reassign them',
  },

  // Message notifications
  message: {
    pinAllocated: 'Pin {{pin}} has been allocated {{function}} function',
    pinUpdated: 'Pin {{pin}} function has been updated to {{function}}',
    pinDeallocated: 'Pin allocation has been cancelled',
    allCleared: 'All pin allocations have been cleared',
    pinNotSupported: 'Pin {{pin}} does not support {{function}} function',
    projectSaved: 'Project saved',
    projectExported: 'Project exported',
  },

  // Pin viewer
  viewer: {
    title: 'Pin Viewer',
    subtitle: 'View microcontroller pin definitions and functions',
  },

  // Footer
  footer: {
    copyright: '© 2025 Pinly - Open Source Universal Pin Allocation Tool',
    supported: 'Supports ESP32, ESP32-S3, Pico 2040, RP2040 and other microcontrollers',
  },
}

